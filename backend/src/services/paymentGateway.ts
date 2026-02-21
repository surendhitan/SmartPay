/**
 * Payment Gateway Service
 * Handles integration with external payment providers
 * In production, integrate with Razorpay, Stripe, or PayU
 */

import crypto from 'crypto';

// Payment Gateway Configuration
const PAYMENT_CONFIG = {
    merchantId: process.env.MERCHANT_ID || 'SMARTPAY_MERCHANT',
    merchantKey: process.env.MERCHANT_KEY || 'test_key_12345',
    apiEndpoint: process.env.PAYMENT_API_URL || 'https://api.payment-gateway.com',
    webhookSecret: process.env.WEBHOOK_SECRET || 'webhook_secret_key',
};

// Payment Status Enum
export enum PaymentStatus {
    PENDING = 'PENDING',
    PROCESSING = 'PROCESSING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
}

// Payment Method Enum
export enum PaymentMethod {
    UPI = 'UPI',
    QR_CODE = 'QR_CODE',
    DEBIT_CARD = 'DEBIT_CARD',
    CREDIT_CARD = 'CREDIT_CARD',
    NET_BANKING = 'NET_BANKING',
}

// Payment Request Interface
export interface PaymentRequest {
    userId: number;
    amount: number;
    method: PaymentMethod;
    metadata?: {
        upiApp?: string;
        cardLast4?: string;
        cardHolder?: string;
        bankName?: string;
    };
}

// Payment Response Interface
export interface PaymentResponse {
    success: boolean;
    transactionId: string;
    paymentId?: string;
    status: PaymentStatus;
    amount: number;
    message: string;
    timestamp: Date;
}

/**
 * Generate unique transaction ID
 */
export function generateTransactionId(): string {
    const timestamp = Date.now().toString();
    const random = crypto.randomBytes(4).toString('hex').toUpperCase();
    return `TXN${timestamp.slice(-8)}${random}`;
}

/**
 * Generate payment signature for security
 */
export function generatePaymentSignature(data: any): string {
    const payload = JSON.stringify(data);
    return crypto
        .createHmac('sha256', PAYMENT_CONFIG.merchantKey)
        .update(payload)
        .digest('hex');
}

/**
 * Verify payment signature from webhook
 */
export function verifyPaymentSignature(signature: string, data: any): boolean {
    const expectedSignature = generatePaymentSignature(data);
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}

/**
 * Process UPI Payment
 * In production: Integrate with UPI payment gateway
 */
export async function processUpiPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
        const transactionId = generateTransactionId();

        // Simulate UPI payment processing
        // In production, call actual UPI gateway API
        const isSuccess = await simulatePaymentProcessing();

        if (isSuccess) {
            return {
                success: true,
                transactionId,
                paymentId: `UPI${Date.now()}`,
                status: PaymentStatus.SUCCESS,
                amount: request.amount,
                message: `Payment successful via ${request.metadata?.upiApp || 'UPI'}`,
                timestamp: new Date(),
            };
        } else {
            return {
                success: false,
                transactionId,
                status: PaymentStatus.FAILED,
                amount: request.amount,
                message: 'UPI payment failed',
                timestamp: new Date(),
            };
        }
    } catch (error) {
        console.error('UPI payment error:', error);
        throw new Error('UPI payment processing failed');
    }
}

/**
 * Process QR Code Payment
 * In production: Integrate with QR payment gateway
 */
export async function processQrPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
        const transactionId = generateTransactionId();

        // Generate UPI QR string
        const qrData = generateUpiQrString(request.amount);

        // Simulate QR payment verification
        const isSuccess = await simulatePaymentProcessing();

        if (isSuccess) {
            return {
                success: true,
                transactionId,
                paymentId: `QR${Date.now()}`,
                status: PaymentStatus.SUCCESS,
                amount: request.amount,
                message: 'QR code payment successful',
                timestamp: new Date(),
            };
        } else {
            return {
                success: false,
                transactionId,
                status: PaymentStatus.FAILED,
                amount: request.amount,
                message: 'QR payment verification failed',
                timestamp: new Date(),
            };
        }
    } catch (error) {
        console.error('QR payment error:', error);
        throw new Error('QR payment processing failed');
    }
}

/**
 * Process Card Payment
 * In production: Integrate with Razorpay, Stripe, or similar
 */
export async function processCardPayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
        const transactionId = generateTransactionId();

        // Validate card details (already done on frontend)
        // In production, tokenize card and send to payment gateway

        // Simulate card payment processing
        const isSuccess = await simulatePaymentProcessing();

        if (isSuccess) {
            return {
                success: true,
                transactionId,
                paymentId: `CARD${Date.now()}`,
                status: PaymentStatus.SUCCESS,
                amount: request.amount,
                message: `Payment successful via ${request.method}`,
                timestamp: new Date(),
            };
        } else {
            return {
                success: false,
                transactionId,
                status: PaymentStatus.FAILED,
                amount: request.amount,
                message: 'Card payment declined',
                timestamp: new Date(),
            };
        }
    } catch (error) {
        console.error('Card payment error:', error);
        throw new Error('Card payment processing failed');
    }
}

/**
 * Generate UPI QR String
 */
export function generateUpiQrString(amount: number): string {
    const upiId = 'smartpay@upi';
    const merchantName = 'SmartPay';
    const currency = 'INR';
    const transactionNote = 'Load Money to Wallet';

    return `upi://pay?pa=${upiId}&pn=${merchantName}&am=${amount}&cu=${currency}&tn=${encodeURIComponent(transactionNote)}`;
}

/**
 * Simulate payment processing (for demo)
 * In production, this would be actual API calls to payment gateway
 */
async function simulatePaymentProcessing(): Promise<boolean> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 95% success rate for demo
    return Math.random() > 0.05;
}

/**
 * Initiate Refund
 * In production: Call payment gateway refund API
 */
export async function initiateRefund(
    transactionId: string,
    amount: number,
    reason: string
): Promise<PaymentResponse> {
    try {
        const refundId = `REFUND${Date.now()}`;

        // Simulate refund processing
        const isSuccess = await simulatePaymentProcessing();

        if (isSuccess) {
            return {
                success: true,
                transactionId: refundId,
                status: PaymentStatus.REFUNDED,
                amount,
                message: 'Refund processed successfully',
                timestamp: new Date(),
            };
        } else {
            return {
                success: false,
                transactionId: refundId,
                status: PaymentStatus.FAILED,
                amount,
                message: 'Refund processing failed',
                timestamp: new Date(),
            };
        }
    } catch (error) {
        console.error('Refund error:', error);
        throw new Error('Refund processing failed');
    }
}

/**
 * Verify payment status
 * In production: Query payment gateway for transaction status
 */
export async function verifyPaymentStatus(transactionId: string): Promise<PaymentStatus> {
    try {
        // Simulate status check
        await new Promise(resolve => setTimeout(resolve, 500));

        // For demo, return success
        return PaymentStatus.SUCCESS;
    } catch (error) {
        console.error('Payment verification error:', error);
        return PaymentStatus.FAILED;
    }
}

/**
 * Handle payment webhook
 * In production: Verify signature and process webhook data
 */
export async function handlePaymentWebhook(payload: any, signature: string): Promise<boolean> {
    try {
        // Verify webhook signature
        const isValid = verifyPaymentSignature(signature, payload);

        if (!isValid) {
            console.error('Invalid webhook signature');
            return false;
        }

        // Process webhook data
        const { event, transactionId, status, amount } = payload;

        console.log(`Webhook received: ${event} for ${transactionId}`);

        // Update transaction status in database
        // This would be handled by the payment controller

        return true;
    } catch (error) {
        console.error('Webhook processing error:', error);
        return false;
    }
}

export default {
    processUpiPayment,
    processQrPayment,
    processCardPayment,
    initiateRefund,
    verifyPaymentStatus,
    handlePaymentWebhook,
    generateTransactionId,
    generateUpiQrString,
};
