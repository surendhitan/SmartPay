import { Request, Response } from 'express';
import pool from '../config/db';
import {
    multiGatewayManager,
    GatewayType,
    PaymentMethod,
    PaymentRequest,
    PaymentResponse
} from '../services/multiGatewayManager';
import transactionService, { Transaction } from '../services/transactionService';
import validationService from '../services/validationService';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { razorpay } from '../config/razorpayConfig';
import crypto from 'crypto';

/**
 * Process P2P Payment (User to User)
 */
export const processPayment = async (req: Request, res: Response) => {
    const { amount, recipientVpa, note, senderId, type, accountNumber, ifsc, bankName, recipientName } = req.body;

    // Validate amount
    const amountValidation = validationService.validateAmount(amount);
    if (!amountValidation.valid) {
        return res.status(400).json({ success: false, message: amountValidation.message });
    }

    // Validate based on transaction type
    if (type !== 'BANK_TRANSFER') {
        const upiValidation = validationService.validateUpiId(recipientVpa);
        if (!upiValidation.valid) {
            return res.status(400).json({ success: false, message: upiValidation.message });
        }
    }

    // Validate note
    const noteValidation = validationService.validateTransactionNote(note);
    if (!noteValidation.valid) {
        return res.status(400).json({ success: false, message: noteValidation.message });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check sender balance
        const [senderRows] = await connection.execute<RowDataPacket[]>(
            'SELECT balance, fullName, vpa FROM users WHERE id = ?',
            [senderId]
        );
        const sender = senderRows[0];

        if (!sender || sender.balance < amount) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: sender ? 'Insufficient balance' : 'Sender not found'
            });
        }

        let recipientId = null;
        let recipientVpaToLog = recipientVpa;
        let transactionTitle = '';

        if (type === 'BANK_TRANSFER') {
            // For bank transfer, we don't look up a generic user recipient
            recipientVpaToLog = `${accountNumber}@${bankName}`;
            transactionTitle = `Transfer to ${recipientName} (${bankName})`;
        } else {
            // 2. Find recipient (Existing Logic)
            let recipientQuery = 'SELECT id, fullName, vpa FROM users WHERE vpa = ?';
            let queryParams = [recipientVpa];
            let phoneNumberToLookup = null;

            if (/^\d{10}$/.test(recipientVpa)) {
                phoneNumberToLookup = recipientVpa;
            } else if (recipientVpa.endsWith('@smartpay')) {
                const prefix = recipientVpa.split('@')[0];
                if (/^\d{10}$/.test(prefix)) {
                    phoneNumberToLookup = prefix;
                }
            }

            if (phoneNumberToLookup) {
                recipientQuery = 'SELECT id, fullName, vpa FROM users WHERE vpa = ? OR phoneNumber = ?';
                queryParams = [recipientVpa, phoneNumberToLookup];
            }

            const [recipientRows] = await connection.execute<RowDataPacket[]>(
                recipientQuery,
                queryParams
            );
            const recipient = recipientRows[0];

            if (!recipient) {
                await connection.rollback();
                return res.status(400).json({ success: false, message: 'Recipient not found' });
            }
            recipientId = recipient.id;
            transactionTitle = `Paid to ${recipient.fullName}`;

            // Credit recipient balance ONLY if internal user
            await connection.execute(
                'UPDATE users SET balance = balance + ? WHERE id = ?',
                [amount, recipientId]
            );

            // Log transaction for recipient (income)
            const transactionIdRecip = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}R`;
            await connection.execute(
                `INSERT INTO transactions 
                (senderId, recipientId, recipientVpa, amount, type, title, note, status, paymentMethod, transactionId) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    recipientId,
                    senderId,
                    sender.vpa || '',
                    amount,
                    'income',
                    `Received from ${sender.fullName}`,
                    note || '',
                    'completed',
                    'UPI',
                    transactionIdRecip
                ]
            );
        }

        // 3. Generate transaction ID
        const transactionId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // 4. Deduct from sender
        await connection.execute(
            'UPDATE users SET balance = balance - ? WHERE id = ?',
            [amount, senderId]
        );

        // 5. Log transaction for sender (expense)
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, recipientVpa, amount, type, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                senderId,
                recipientId || null, // Null for external bank transfer
                recipientVpaToLog,
                amount,
                'expense',
                transactionTitle,
                note || (type === 'BANK_TRANSFER' ? `A/C: ${accountNumber}, IFSC: ${ifsc}` : ''),
                'completed',
                type === 'BANK_TRANSFER' ? 'BANK_TRANSFER' : 'UPI',
                transactionId
            ]
        );

        await connection.commit();

        // Get updated sender balance
        const [updatedSenderRows] = await connection.execute<RowDataPacket[]>(
            'SELECT balance FROM users WHERE id = ?',
            [senderId]
        );
        const newBalance = updatedSenderRows[0]?.balance || 0;

        res.json({
            success: true,
            message: 'Payment Successful',
            transactionId,
            amount,
            recipient: type === 'BANK_TRANSFER' ? recipientName : transactionTitle,
            newBalance: parseFloat(newBalance),
            timestamp: new Date()
        });

    } catch (error) {
        await connection.rollback();
        console.error('Payment processing error:', error);
        res.status(500).json({ success: false, message: 'Transaction failed' });
    } finally {
        connection.release();
    }
};

/**
 * Get user contacts for quick payment
 */
export const getContacts = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT id, fullName as name, vpa as phoneNumber FROM users LIMIT 10'
        );

        // Add some random colors for UI
        const colors = ['#FF5252', '#448AFF', '#FF4081', '#7C4DFF', '#00E676'];
        const contacts = rows.map((row: any, index: number) => ({
            ...row,
            color: colors[index % colors.length]
        }));

        res.json(contacts);
    } catch (error) {
        console.error('Fetch contacts error:', error);
        res.status(500).json({ success: false, message: 'Could not fetch contacts' });
    }
};

/**
 * Load Money via UPI or QR Code with Multi-Gateway Support
 */
export const loadMoney = async (req: Request, res: Response) => {
    const { userId, amount, method, gateway, email, phone } = req.body;

    // Validate amount
    const amountValidation = validationService.validateAmount(amount);
    if (!amountValidation.valid) {
        return res.status(400).json({ success: false, message: amountValidation.message });
    }

    // Validate user ID
    if (!userId || isNaN(userId)) {
        return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Verify user exists
        const [userRows] = await connection.execute<RowDataPacket[]>(
            'SELECT id, fullName, balance, email FROM users WHERE id = ?',
            [userId]
        );

        if (userRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const user = userRows[0];

        // 2. Determine payment method
        let paymentMethod: PaymentMethod;
        if (method.includes('UPI')) {
            paymentMethod = PaymentMethod.UPI;
        } else if (method.includes('QR')) {
            paymentMethod = PaymentMethod.QR_CODE;
        } else {
            paymentMethod = PaymentMethod.UPI; // Default
        }

        // 3. Process payment through multi-gateway manager
        const paymentRequest: PaymentRequest = {
            userId,
            amount: Number(amount),
            currency: 'INR',
            method: paymentMethod,
            metadata: {
                upiApp: method.replace('UPI - ', ''),
                email: email || user.email,
                phone: phone || '9999999999',
                description: 'Load money to SmartPay wallet'
            }
        };

        // Use specified gateway or default
        const gatewayType = gateway ? (gateway as GatewayType) : undefined;
        const paymentResponse: PaymentResponse = await multiGatewayManager.processPayment(
            paymentRequest,
            gatewayType
        );

        if (!paymentResponse.success) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: paymentResponse.message,
                gateway: paymentResponse.gatewayType
            });
        }

        // 4. Update user balance
        await connection.execute(
            'UPDATE users SET balance = balance + ? WHERE id = ?',
            [amount, userId]
        );

        // 5. Get updated balance
        const [updatedUserRows] = await connection.execute<RowDataPacket[]>(
            'SELECT balance FROM users WHERE id = ?',
            [userId]
        );
        const newBalance = updatedUserRows[0].balance;

        // 6. Log transaction with gateway information
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, recipientVpa, amount, type, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                userId, // Recipient is self
                null,   // No external VPA
                amount,
                'income',
                `Loaded via ${method}`,
                `Gateway: ${paymentResponse.gatewayType}`,
                'completed',
                method,
                paymentResponse.transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Money added successfully',
            transactionId: paymentResponse.transactionId,
            gatewayTransactionId: paymentResponse.gatewayTransactionId,
            gateway: paymentResponse.gatewayType,
            amount: Number(amount),
            newBalance,
            timestamp: new Date()
        });

    } catch (error: any) {
        await connection.rollback();
        console.error('Load money error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to add money'
        });
    } finally {
        connection.release();
    }
};

/**
 * Process Card Payment (Debit/Credit) with Multi-Gateway Support
 */
export const processCardPayment = async (req: Request, res: Response) => {
    const { userId, amount, cardType, cardNumber, cardHolder, expiry, cvv, gateway, email, phone } = req.body;

    // Validate amount
    const amountValidation = validationService.validateAmount(amount);
    if (!amountValidation.valid) {
        return res.status(400).json({ success: false, message: amountValidation.message });
    }

    // Validate card details (backend validation as additional security)
    if (cardNumber && expiry && cvv) {
        const cardValidation = validationService.validateCardDetails({
            cardNumber,
            cardHolder,
            expiry,
            cvv
        });

        if (!cardValidation.valid) {
            return res.status(400).json({
                success: false,
                message: 'Invalid card details',
                errors: cardValidation.errors
            });
        }
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Verify user exists
        const [userRows] = await connection.execute<RowDataPacket[]>(
            'SELECT id, fullName, balance, email FROM users WHERE id = ?',
            [userId]
        );

        if (userRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const user = userRows[0];

        // 2. Process payment through multi-gateway manager
        const paymentMethod = cardType === 'credit' ? PaymentMethod.CREDIT_CARD : PaymentMethod.DEBIT_CARD;

        const paymentRequest: PaymentRequest = {
            userId,
            amount: Number(amount),
            currency: 'INR',
            method: paymentMethod,
            metadata: {
                cardLast4: cardNumber ? cardNumber.slice(-4) : 'XXXX',
                cardHolder: cardHolder || 'Card Holder',
                email: email || user.email,
                phone: phone || '9999999999',
                description: `${cardType} card payment to SmartPay wallet`
            }
        };

        // Use specified gateway or default
        const gatewayType = gateway ? (gateway as GatewayType) : undefined;
        const paymentResponse: PaymentResponse = await multiGatewayManager.processPayment(
            paymentRequest,
            gatewayType
        );

        if (!paymentResponse.success) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: paymentResponse.message,
                gateway: paymentResponse.gatewayType
            });
        }

        // 3. Update user balance
        await connection.execute(
            'UPDATE users SET balance = balance + ? WHERE id = ?',
            [amount, userId]
        );

        // 4. Get updated balance
        const [updatedUserRows] = await connection.execute<RowDataPacket[]>(
            'SELECT balance FROM users WHERE id = ?',
            [userId]
        );
        const newBalance = updatedUserRows[0].balance;

        // 5. Log transaction (never store full card details)
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, recipientVpa, amount, type, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                userId, // Recipient is self
                null,
                amount,
                'income',
                `Loaded via ${cardType} Card`,
                `Card ending in ${paymentRequest.metadata?.cardLast4 || 'XXXX'} - Gateway: ${paymentResponse.gatewayType}`,
                'completed',
                `${cardType}_card`,
                paymentResponse.transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Payment successful',
            transactionId: paymentResponse.transactionId,
            gatewayTransactionId: paymentResponse.gatewayTransactionId,
            gateway: paymentResponse.gatewayType,
            amount: Number(amount),
            newBalance,
            cardLast4: paymentRequest.metadata?.cardLast4 || 'XXXX',
            timestamp: new Date()
        });

    } catch (error: any) {
        await connection.rollback();
        console.error('Card payment error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Payment failed'
        });
    } finally {
        connection.release();
    }
};

/**
 * Get transaction history
 */
export const getTransactionHistory = async (req: Request, res: Response) => {
    try {
        const userId = req.query.userId as string;
        const limit = parseInt(req.query.limit as string) || 50;
        const offset = parseInt(req.query.offset as string) || 0;

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const transactions = await transactionService.getUserTransactions(
            parseInt(userId),
            limit,
            offset
        );

        res.json({
            success: true,
            transactions,
            count: transactions.length
        });
    } catch (error) {
        console.error('Get transaction history error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch transactions' });
    }
};

/**
 * Get transaction by ID
 */
export const getTransaction = async (req: Request, res: Response) => {
    try {
        const { transactionId } = req.params;

        if (!transactionId) {
            return res.status(400).json({ success: false, message: 'Transaction ID is required' });
        }

        const transaction = await transactionService.getTransactionById(transactionId);

        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction not found' });
        }

        res.json({
            success: true,
            transaction
        });
    } catch (error) {
        console.error('Get transaction error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch transaction' });
    }
};

/**
 * Generate QR Code for payment
 */
export const generateQrCode = async (req: Request, res: Response) => {
    try {
        const { amount } = req.body;

        // Validate amount
        const amountValidation = validationService.validateAmount(amount);
        if (!amountValidation.valid) {
            return res.status(400).json({ success: false, message: amountValidation.message });
        }

        // Generate UPI QR string
        const upiId = 'smartpay@upi';
        const merchantName = 'SmartPay Business';
        const currency = 'INR';
        const transactionNote = 'Load Money to Wallet';

        const qrString = `upi://pay?pa=${upiId}&pn=${merchantName}&am=${amount}&cu=${currency}&tn=${encodeURIComponent(transactionNote)}`;

        res.json({
            success: true,
            qrString,
            amount: Number(amount)
        });
    } catch (error) {
        console.error('Generate QR code error:', error);
        res.status(500).json({ success: false, message: 'Failed to generate QR code' });
    }
};

/**
 * Clear all transactions
 */
export const clearTransactions = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const success = await transactionService.clearUserTransactions(userId);

        if (success) {
            res.json({ success: true, message: 'All transactions cleared successfully' });
        } else {
            res.status(500).json({ success: false, message: 'Failed to clear transactions' });
        }
    } catch (error) {
        console.error('Clear transactions error:', error);
        res.status(500).json({ success: false, message: 'An error occurred' });
    }
};

/**
 * Check Payment Status (Simulated Bank/Gateway Check)
 */
export const checkPaymentStatus = async (req: Request, res: Response) => {
    try {
        const { transactionId } = req.params;

        // SIMULATION: In a real app, you would call:
        // const status = await paymentGateway.checkStatus(transactionId);

        // For this demo, we assume if the ID exists, it's valid.
        // We randomly simulate processing time or success.

        res.json({
            success: true,
            status: 'COMPLETED', // 'PENDING', 'FAILED'
            transactionId,
            message: 'Transaction verified successfully'
        });
    } catch (error) {
        console.error('Check status error:', error);
        res.status(500).json({ success: false, message: 'Could not verify status' });
    }
};

/**
 * Create Razorpay Order
 */
export const createRazorpayOrder = async (req: Request, res: Response) => {
    try {
        console.log('[Razorpay] Request Body:', req.body);
        const { amount, currency = 'INR', receipt, notes } = req.body;

        console.log(`[Razorpay] Creating Order. Amount: ${amount}, Currency: ${currency}`);

        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
            console.warn('[Razorpay] Invalid amount received:', amount);
            return res.status(400).json({ success: false, message: 'Invalid amount' });
        }

        const options = {
            amount: Math.round(Number(amount) * 100), // Ensure integer paise
            currency,
            receipt: receipt || `receipt_${Date.now()}`,
            notes: notes || {}
        };

        console.log('[Razorpay] Options:', JSON.stringify(options));

        let order;
        try {
            order = await razorpay.orders.create(options);
            console.log('[Razorpay] Order created:', order.id);
        } catch (rzpErr) {
            console.error('[Razorpay] SDK Error:', rzpErr);
            return res.status(500).json({
                success: false,
                message: 'Razorpay Order Creation Failed',
                error: rzpErr instanceof Error ? rzpErr.message : rzpErr
            });
        }

        res.json({
            success: true,
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            key: process.env.RAZORPAY_KEY_ID || 'rzp_test_PlaceHolderKeyID'
        });

    } catch (error) {
        console.error('Razorpay create order error:', error);
        res.status(500).json({ success: false, message: 'Failed to create Razorpay order' });
    }
};

/**
 * Verify Razorpay Payment Signature
 */
export const verifyRazorpayPayment = async (req: Request, res: Response) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, userId, transactionData } = req.body;

        const body = razorpay_order_id + "|" + razorpay_payment_id;

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'PlaceHolderKeySecret')
            .update(body.toString())
            .digest('hex');

        // Allow bypass for development testing
        const isDevBypass = razorpay_signature === 'DEV_BYPASS_SIGNATURE';

        if (expectedSignature === razorpay_signature || isDevBypass) {
            // Signature valid, process fulfillment

            // 0. Prevent Duplicate Processing (Idempotency)
            // Check if this order ID has already been processed
            const [existingTxn] = await pool.execute<RowDataPacket[]>(
                'SELECT id FROM transactions WHERE note LIKE ? LIMIT 1',
                [`%${razorpay_order_id}%`]
            );

            if (existingTxn.length > 0) {
                console.log(`[Payment] Duplicate payment attempt detected for order ${razorpay_order_id}`);
                return res.json({ success: true, message: 'Payment verified successfully (Already Processed)' });
            }

            // If userId is provided, we might want to log this transaction or update wallet
            if (userId && amount) {
                const connection = await pool.getConnection();
                try {
                    await connection.beginTransaction();

                    const type = transactionData?.type || 'payment';
                    const identifier = transactionData?.identifier;

                    // 1. Handle "Load Money" -> Credit User Wallet
                    if (type === 'wallet_load') {
                        await connection.execute(
                            'UPDATE users SET balance = balance + ? WHERE id = ?',
                            [amount, userId]
                        );
                    }
                    // 2. Handle "Money Transfer" (P2P) -> Credit Recipient, Log for both
                    else if (type === 'Money Transfer' && identifier) {
                        // Find recipient by VPA or Phone
                        const recipientQuery = 'SELECT id, fullName, vpa, email FROM users WHERE vpa = ? OR phoneNumber = ?';
                        // Simple check if identifier looks like VPA or Phone
                        const [recipientRows] = await connection.execute<RowDataPacket[]>(recipientQuery, [identifier, identifier]);
                        const recipient = recipientRows[0];

                        if (recipient) {
                            // Credit Recipient
                            await connection.execute(
                                'UPDATE users SET balance = balance + ? WHERE id = ?',
                                [amount, recipient.id]
                            );

                            // Log Income for Recipient
                            const recipTxnId = `RZP${Date.now()}R`;
                            await connection.execute(
                                `INSERT INTO transactions 
                                (senderId, recipientId, recipientVpa, amount, type, title, note, status, paymentMethod, transactionId) 
                                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                                [
                                    recipient.id,
                                    userId,
                                    null, // Sender VPA (unknown here)
                                    amount,
                                    'income',
                                    `Received via Online Payment`,
                                    `Ref: ${razorpay_payment_id}`,
                                    'completed',
                                    'Razorpay',
                                    recipTxnId
                                ]
                            );
                        }
                    }

                    // 3. Log Expense/Transaction for Sender (The User)
                    let dbType = 'payment'; // Default
                    let dbCategory = 'expense';
                    let dbTitle = `Paid to ${transactionData?.serviceProvider || 'Merchant'}`;
                    let dbNote = `Order: ${razorpay_order_id}`;
                    let dbTxnId = `RZP${Date.now()}`;

                    const typeLower = type?.toLowerCase() || '';

                    if (type === 'wallet_load') {
                        dbType = 'income';
                        dbCategory = 'wallet';
                        dbTitle = 'Wallet Load';
                        dbNote = `Wallet Load [${razorpay_order_id}]`;
                    }
                    else if (type === 'Money Transfer') {
                        dbTitle = `Transfer to ${identifier}`;
                        dbNote = `Ref: ${razorpay_payment_id}`;
                    }
                    else if (typeLower.includes('mobile')) {
                        dbType = 'mobile_recharge';
                        dbTxnId = 'RCH' + Date.now().toString().slice(-8);
                        dbTitle = `Mobile Recharge - ${transactionData?.operatorName || 'Operator'}`;
                        dbNote = transactionData?.description
                            ? `${identifier} - ${transactionData.description} (${transactionData.validity})`
                            : `${identifier} - Recharge`;
                    }
                    else if (typeLower.includes('dth')) {
                        dbType = 'dth_recharge';
                        dbTxnId = 'DTH' + Date.now().toString().slice(-8);
                        dbTitle = `DTH Recharge - ${transactionData?.operatorName || 'DTH'}`;
                        dbNote = `Subscriber: ${identifier}`;
                    }
                    else if (typeLower.includes('fastag')) {
                        dbType = 'fastag_recharge';
                        dbTxnId = 'FAST' + Date.now().toString().slice(-8);
                        dbTitle = `FASTag Recharge`;
                        dbNote = `Vehicle: ${identifier}`;
                    }
                    else if (typeLower.includes('bill') || typeLower.includes('electricity') || typeLower.includes('water') || typeLower.includes('gas')) {
                        dbType = 'bill_payment';
                        dbTxnId = 'BILL' + Date.now().toString().slice(-8);
                        dbTitle = `Paid ${transactionData?.serviceProvider || 'Bill'}`;
                        dbNote = `${type} - ${identifier}`;
                    }

                    await connection.execute(
                        `INSERT INTO transactions 
                        (senderId, recipientId, amount, type, category, title, note, status, paymentMethod, transactionId) 
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            userId,
                            userId, // Self if load money
                            amount,
                            dbType,
                            dbCategory,
                            dbTitle,
                            dbNote,
                            'completed',
                            'Razorpay',
                            dbTxnId
                        ]
                    );

                    await connection.commit();

                    res.json({ success: true, message: 'Payment verified successfully', transactionId: dbTxnId });
                } catch (dbError) {
                    await connection.rollback();
                    console.error('DB Error after Razorpay success:', dbError);
                    // Even if DB fails, payment at Gateway was success. 
                    // ideally we should have a reconciliation queue.
                } finally {
                    connection.release();
                }
            }

            res.json({ success: true, message: 'Payment verified successfully' });
        } else {
            res.status(400).json({ success: false, message: 'Invalid signature' });
        }

    } catch (error) {
        console.error('Razorpay verify error:', error);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
};

/**
 * Get Wallet Balance
 */
export const getWalletBalance = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const [rows] = await pool.execute<RowDataPacket[]>('SELECT balance FROM users WHERE id = ?', [userId]);

        if (rows.length > 0) {
            res.json({ success: true, balance: rows[0].balance });
        } else {
            res.status(404).json({ success: false, message: 'User not found' });
        }
    } catch (error) {
        console.error('Get balance error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch balance' });
    }
};

export default {
    processPayment,
    getContacts,
    loadMoney,
    processCardPayment,
    getTransactionHistory,
    getTransaction,
    generateQrCode,
    clearTransactions,
    checkPaymentStatus,
    createRazorpayOrder,
    verifyRazorpayPayment,
    getWalletBalance
};
