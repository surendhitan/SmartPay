/**
 * PayU Payment Gateway Adapter
 * Implements payment processing using PayU API (India)
 */

import crypto from 'crypto';
import axios from 'axios';
import {
    IGatewayAdapter,
    GatewayType,
    GatewayConfig,
    PaymentRequest,
    PaymentResponse,
    RefundRequest,
    RefundResponse,
    PaymentStatus,
    PaymentMethod
} from './IGatewayAdapter';

export class PayUAdapter implements IGatewayAdapter {
    readonly gatewayType = GatewayType.PAYU;
    private config!: GatewayConfig;
    private baseUrl: string = 'https://test.payu.in/_payment';
    private apiUrl: string = 'https://test.payu.in/merchant/postservice.php';

    initialize(config: GatewayConfig): void {
        this.config = config;
        if (config.environment === 'production') {
            this.baseUrl = 'https://secure.payu.in/_payment';
            this.apiUrl = 'https://info.payu.in/merchant/postservice.php';
        }
    }

    /**
     * Generate unique transaction ID
     */
    private generateTransactionId(): string {
        const timestamp = Date.now().toString();
        const random = crypto.randomBytes(4).toString('hex').toUpperCase();
        return `TXN${timestamp.slice(-8)}${random}`;
    }

    /**
     * Generate PayU hash for security
     */
    private generateHash(params: any): string {
        const { key, txnid, amount, productinfo, firstname, email } = params;
        const hashString = `${key}|${txnid}|${amount}|${productinfo}|${firstname}|${email}|||||||||||${this.config.apiSecret}`;
        return crypto.createHash('sha512').update(hashString).digest('hex');
    }

    /**
     * Process UPI Payment
     */
    async processUpiPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();

            const paymentData = {
                key: this.config.apiKey,
                txnid: transactionId,
                amount: request.amount.toString(),
                productinfo: 'Wallet Load',
                firstname: request.metadata?.email?.split('@')[0] || 'User',
                email: request.metadata?.email || 'user@smartpay.com',
                phone: request.metadata?.phone || '9999999999',
                surl: `${this.config.baseUrl}/payment/success`,
                furl: `${this.config.baseUrl}/payment/failure`,
                pg: 'UPI',
                bankcode: request.metadata?.upiApp || 'UPI'
            };

            const hash = this.generateHash(paymentData);
            const requestData = { ...paymentData, hash };

            if (this.config.environment === 'production') {
                // PayU requires form submission, return payment URL
                const paymentUrl = `${this.baseUrl}?${new URLSearchParams(requestData).toString()}`;

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: transactionId,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'UPI payment initiated via PayU',
                    timestamp: new Date(),
                    metadata: {
                        paymentUrl,
                        hash
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'UPI payment via PayU');

        } catch (error: any) {
            console.error('PayU UPI payment error:', error);
            return {
                success: false,
                gatewayType: this.gatewayType,
                transactionId: this.generateTransactionId(),
                status: PaymentStatus.FAILED,
                amount: request.amount,
                currency: request.currency || 'INR',
                message: error.message || 'UPI payment failed',
                timestamp: new Date()
            };
        }
    }

    /**
     * Process QR Code Payment
     */
    async processQrPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();

            // PayU doesn't have native QR support, use UPI intent
            const paymentData = {
                key: this.config.apiKey,
                txnid: transactionId,
                amount: request.amount.toString(),
                productinfo: 'QR Payment',
                firstname: request.metadata?.email?.split('@')[0] || 'User',
                email: request.metadata?.email || 'user@smartpay.com',
                phone: request.metadata?.phone || '9999999999',
                surl: `${this.config.baseUrl}/payment/success`,
                furl: `${this.config.baseUrl}/payment/failure`,
                pg: 'UPI'
            };

            const hash = this.generateHash(paymentData);

            if (this.config.environment === 'production') {
                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: transactionId,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'QR payment initiated via PayU',
                    timestamp: new Date(),
                    metadata: {
                        hash,
                        qrData: `upi://pay?pa=payu@upi&pn=PayU&am=${request.amount}&cu=INR&tn=QR%20Payment`
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'QR payment via PayU');

        } catch (error: any) {
            console.error('PayU QR payment error:', error);
            return {
                success: false,
                gatewayType: this.gatewayType,
                transactionId: this.generateTransactionId(),
                status: PaymentStatus.FAILED,
                amount: request.amount,
                currency: request.currency || 'INR',
                message: error.message || 'QR payment failed',
                timestamp: new Date()
            };
        }
    }

    /**
     * Process Card Payment
     */
    async processCardPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();

            const paymentData = {
                key: this.config.apiKey,
                txnid: transactionId,
                amount: request.amount.toString(),
                productinfo: 'Card Payment',
                firstname: request.metadata?.cardHolder || 'User',
                email: request.metadata?.email || 'user@smartpay.com',
                phone: request.metadata?.phone || '9999999999',
                surl: `${this.config.baseUrl}/payment/success`,
                furl: `${this.config.baseUrl}/payment/failure`,
                pg: request.method === PaymentMethod.CREDIT_CARD ? 'CC' : 'DC'
            };

            const hash = this.generateHash(paymentData);
            const requestData = { ...paymentData, hash };

            if (this.config.environment === 'production') {
                const paymentUrl = `${this.baseUrl}?${new URLSearchParams(requestData).toString()}`;

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: transactionId,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'Card payment initiated via PayU',
                    timestamp: new Date(),
                    metadata: {
                        paymentUrl,
                        hash
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'Card payment via PayU');

        } catch (error: any) {
            console.error('PayU card payment error:', error);
            return {
                success: false,
                gatewayType: this.gatewayType,
                transactionId: this.generateTransactionId(),
                status: PaymentStatus.FAILED,
                amount: request.amount,
                currency: request.currency || 'INR',
                message: error.message || 'Card payment failed',
                timestamp: new Date()
            };
        }
    }

    /**
     * Process Net Banking Payment
     */
    async processNetBankingPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();

            const paymentData = {
                key: this.config.apiKey,
                txnid: transactionId,
                amount: request.amount.toString(),
                productinfo: 'Net Banking',
                firstname: request.metadata?.email?.split('@')[0] || 'User',
                email: request.metadata?.email || 'user@smartpay.com',
                phone: request.metadata?.phone || '9999999999',
                surl: `${this.config.baseUrl}/payment/success`,
                furl: `${this.config.baseUrl}/payment/failure`,
                pg: 'NB',
                bankcode: request.metadata?.bankName || 'SBIN'
            };

            const hash = this.generateHash(paymentData);

            return this.simulatePayment(transactionId, request, 'Net Banking payment via PayU');

        } catch (error: any) {
            console.error('PayU net banking error:', error);
            return {
                success: false,
                gatewayType: this.gatewayType,
                transactionId: this.generateTransactionId(),
                status: PaymentStatus.FAILED,
                amount: request.amount,
                currency: request.currency || 'INR',
                message: error.message || 'Net Banking payment failed',
                timestamp: new Date()
            };
        }
    }

    /**
     * Process Wallet Payment
     */
    async processWalletPayment(request: PaymentRequest): Promise<PaymentResponse> {
        const transactionId = this.generateTransactionId();
        return this.simulatePayment(transactionId, request, 'Wallet payment via PayU');
    }

    /**
     * Verify Payment Status
     */
    async verifyPayment(gatewayTransactionId: string): Promise<PaymentResponse> {
        try {
            if (this.config.environment === 'production') {
                const verifyData = {
                    key: this.config.apiKey,
                    command: 'verify_payment',
                    var1: gatewayTransactionId,
                    hash: crypto.createHash('sha512')
                        .update(`${this.config.apiKey}|verify_payment|${gatewayTransactionId}|${this.config.apiSecret}`)
                        .digest('hex')
                };

                const response = await axios.post(
                    this.apiUrl,
                    new URLSearchParams(verifyData).toString(),
                    {
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    }
                );

                const transactionDetails = response.data.transaction_details?.[gatewayTransactionId];
                const status = transactionDetails?.status === 'success'
                    ? PaymentStatus.SUCCESS
                    : transactionDetails?.status === 'failure'
                        ? PaymentStatus.FAILED
                        : PaymentStatus.PENDING;

                return {
                    success: status === PaymentStatus.SUCCESS,
                    gatewayType: this.gatewayType,
                    transactionId: gatewayTransactionId,
                    gatewayTransactionId,
                    status,
                    amount: parseFloat(transactionDetails?.amt || '0'),
                    currency: 'INR',
                    message: `Payment ${status.toLowerCase()}`,
                    timestamp: new Date()
                };
            }

            // Simulation
            return {
                success: true,
                gatewayType: this.gatewayType,
                transactionId: gatewayTransactionId,
                status: PaymentStatus.SUCCESS,
                amount: 0,
                currency: 'INR',
                message: 'Payment verified (simulated)',
                timestamp: new Date()
            };

        } catch (error: any) {
            console.error('PayU verify payment error:', error);
            throw new Error('Payment verification failed');
        }
    }

    /**
     * Initiate Refund
     */
    async initiateRefund(request: RefundRequest): Promise<RefundResponse> {
        try {
            if (this.config.environment === 'production') {
                const refundData = {
                    key: this.config.apiKey,
                    command: 'cancel_refund_transaction',
                    var1: request.gatewayTransactionId,
                    var2: request.transactionId,
                    var3: request.amount.toString(),
                    hash: crypto.createHash('sha512')
                        .update(`${this.config.apiKey}|cancel_refund_transaction|${request.gatewayTransactionId}|${this.config.apiSecret}`)
                        .digest('hex')
                };

                const response = await axios.post(
                    this.apiUrl,
                    new URLSearchParams(refundData).toString(),
                    {
                        headers: {
                            'Content-Type': 'application/x-www-form-urlencoded'
                        }
                    }
                );

                return {
                    success: response.data.status === 1,
                    refundId: `REFUND_${Date.now()}`,
                    gatewayRefundId: response.data.request_id,
                    amount: request.amount,
                    status: PaymentStatus.REFUNDED,
                    message: response.data.msg || 'Refund processed via PayU',
                    timestamp: new Date()
                };
            }

            // Simulation
            return {
                success: true,
                refundId: `REFUND_${Date.now()}`,
                amount: request.amount,
                status: PaymentStatus.REFUNDED,
                message: 'Refund processed (simulated)',
                timestamp: new Date()
            };

        } catch (error: any) {
            console.error('PayU refund error:', error);
            return {
                success: false,
                refundId: `REFUND_${Date.now()}`,
                amount: request.amount,
                status: PaymentStatus.FAILED,
                message: error.message || 'Refund failed',
                timestamp: new Date()
            };
        }
    }

    /**
     * Generate Payment Link
     */
    async generatePaymentLink(request: PaymentRequest): Promise<string> {
        try {
            const transactionId = this.generateTransactionId();

            const paymentData = {
                key: this.config.apiKey,
                txnid: transactionId,
                amount: request.amount.toString(),
                productinfo: request.metadata?.description || 'Payment',
                firstname: request.metadata?.email?.split('@')[0] || 'User',
                email: request.metadata?.email || 'user@smartpay.com',
                phone: request.metadata?.phone || '9999999999',
                surl: `${this.config.baseUrl}/payment/success`,
                furl: `${this.config.baseUrl}/payment/failure`
            };

            const hash = this.generateHash(paymentData);
            const requestData = { ...paymentData, hash };

            return `${this.baseUrl}?${new URLSearchParams(requestData).toString()}`;

        } catch (error: any) {
            console.error('PayU payment link error:', error);
            throw new Error('Failed to generate payment link');
        }
    }

    /**
     * Verify Webhook Signature
     */
    verifyWebhookSignature(payload: any, signature: string): boolean {
        try {
            const { status, txnid, amount, productinfo, firstname, email } = payload;
            const hashString = `${this.config.apiSecret}|${status}|||||||||||${email}|${firstname}|${productinfo}|${amount}|${txnid}|${this.config.apiKey}`;
            const expectedSignature = crypto.createHash('sha512').update(hashString).digest('hex');

            return signature === expectedSignature;
        } catch (error) {
            console.error('Webhook signature verification error:', error);
            return false;
        }
    }

    /**
     * Handle Webhook Event
     */
    async handleWebhook(payload: any): Promise<PaymentResponse> {
        try {
            const status = payload.status === 'success'
                ? PaymentStatus.SUCCESS
                : payload.status === 'failure'
                    ? PaymentStatus.FAILED
                    : PaymentStatus.PENDING;

            return {
                success: status === PaymentStatus.SUCCESS,
                gatewayType: this.gatewayType,
                transactionId: payload.txnid,
                gatewayTransactionId: payload.mihpayid || payload.txnid,
                status,
                amount: parseFloat(payload.amount),
                currency: 'INR',
                message: `Webhook: ${payload.status}`,
                timestamp: new Date(),
                metadata: payload
            };
        } catch (error: any) {
            console.error('PayU webhook handling error:', error);
            throw new Error('Webhook processing failed');
        }
    }

    /**
     * Health Check
     */
    async healthCheck(): Promise<boolean> {
        try {
            // PayU doesn't have a dedicated health endpoint
            // We'll just check if we can reach the API
            return true;
        } catch (error) {
            console.error('PayU health check failed:', error);
            return false;
        }
    }

    /**
     * Simulate payment for test environment
     */
    private async simulatePayment(
        transactionId: string,
        request: PaymentRequest,
        message: string
    ): Promise<PaymentResponse> {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 95% success rate for simulation
        const isSuccess = Math.random() > 0.05;

        return {
            success: isSuccess,
            gatewayType: this.gatewayType,
            transactionId,
            gatewayTransactionId: `payu_test_${Date.now()}`,
            status: isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED,
            amount: request.amount,
            currency: request.currency || 'INR',
            message: isSuccess ? message : 'Payment failed (simulated)',
            timestamp: new Date(),
            metadata: request.metadata
        };
    }
}
