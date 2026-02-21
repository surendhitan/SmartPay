/**
 * Razorpay Payment Gateway Adapter
 * Implements payment processing using Razorpay API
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

export class RazorpayAdapter implements IGatewayAdapter {
    readonly gatewayType = GatewayType.RAZORPAY;
    private config!: GatewayConfig;
    private baseUrl: string = 'https://api.razorpay.com/v1';

    initialize(config: GatewayConfig): void {
        this.config = config;
        if (config.environment === 'test') {
            this.baseUrl = 'https://api.razorpay.com/v1'; // Razorpay uses same URL for test/prod
        }
    }

    /**
     * Create authorization header for Razorpay API
     */
    private getAuthHeader(): string {
        const auth = Buffer.from(`${this.config.apiKey}:${this.config.apiSecret}`).toString('base64');
        return `Basic ${auth}`;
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
     * Process UPI Payment
     */
    async processUpiPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();
            const orderId = request.orderId || `ORDER_${Date.now()}`;

            // Create Razorpay order
            const orderData = {
                amount: Math.round(request.amount * 100), // Convert to paise
                currency: request.currency || 'INR',
                receipt: transactionId,
                notes: {
                    userId: request.userId,
                    method: PaymentMethod.UPI,
                    upiApp: request.metadata?.upiApp || 'UPI'
                }
            };

            // In production, make actual API call
            if (this.config.environment === 'production') {
                const response = await axios.post(
                    `${this.baseUrl}/orders`,
                    orderData,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader(),
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayOrderId: response.data.id,
                    gatewayTransactionId: response.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'UPI payment initiated via Razorpay',
                    timestamp: new Date(),
                    metadata: {
                        razorpayOrderId: response.data.id,
                        upiApp: request.metadata?.upiApp
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'UPI payment via Razorpay');

        } catch (error: any) {
            console.error('Razorpay UPI payment error:', error);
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

            // Razorpay QR Code creation
            if (this.config.environment === 'production') {
                const qrData = {
                    type: 'upi_qr',
                    name: 'SmartPay',
                    usage: 'single_use',
                    fixed_amount: true,
                    payment_amount: Math.round(request.amount * 100),
                    description: request.metadata?.description || 'Payment to SmartPay',
                    customer_id: `customer_${request.userId}`,
                    notes: {
                        userId: request.userId,
                        method: PaymentMethod.QR_CODE
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/payments/qr_codes`,
                    qrData,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader(),
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: response.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'QR code generated via Razorpay',
                    timestamp: new Date(),
                    metadata: {
                        qrCodeId: response.data.id,
                        qrCodeUrl: response.data.image_url
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'QR payment via Razorpay');

        } catch (error: any) {
            console.error('Razorpay QR payment error:', error);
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

            // Create Razorpay order for card payment
            if (this.config.environment === 'production') {
                const orderData = {
                    amount: Math.round(request.amount * 100),
                    currency: request.currency || 'INR',
                    receipt: transactionId,
                    method: 'card',
                    notes: {
                        userId: request.userId,
                        cardLast4: request.metadata?.cardLast4,
                        cardHolder: request.metadata?.cardHolder
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/orders`,
                    orderData,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader(),
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayOrderId: response.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'Card payment initiated via Razorpay',
                    timestamp: new Date(),
                    metadata: {
                        razorpayOrderId: response.data.id
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'Card payment via Razorpay');

        } catch (error: any) {
            console.error('Razorpay card payment error:', error);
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
        const transactionId = this.generateTransactionId();
        return this.simulatePayment(transactionId, request, 'Net Banking payment via Razorpay');
    }

    /**
     * Process Wallet Payment
     */
    async processWalletPayment(request: PaymentRequest): Promise<PaymentResponse> {
        const transactionId = this.generateTransactionId();
        return this.simulatePayment(transactionId, request, 'Wallet payment via Razorpay');
    }

    /**
     * Verify Payment Status
     */
    async verifyPayment(gatewayTransactionId: string): Promise<PaymentResponse> {
        try {
            if (this.config.environment === 'production') {
                const response = await axios.get(
                    `${this.baseUrl}/payments/${gatewayTransactionId}`,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader()
                        }
                    }
                );

                const status = response.data.status === 'captured'
                    ? PaymentStatus.SUCCESS
                    : response.data.status === 'failed'
                        ? PaymentStatus.FAILED
                        : PaymentStatus.PENDING;

                return {
                    success: status === PaymentStatus.SUCCESS,
                    gatewayType: this.gatewayType,
                    transactionId: response.data.notes?.transactionId || gatewayTransactionId,
                    gatewayTransactionId: response.data.id,
                    status,
                    amount: response.data.amount / 100,
                    currency: response.data.currency,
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
            console.error('Razorpay verify payment error:', error);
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
                    amount: Math.round(request.amount * 100),
                    notes: {
                        reason: request.reason
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/payments/${request.gatewayTransactionId}/refund`,
                    refundData,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader(),
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return {
                    success: true,
                    refundId: `REFUND_${Date.now()}`,
                    gatewayRefundId: response.data.id,
                    amount: response.data.amount / 100,
                    status: PaymentStatus.REFUNDED,
                    message: 'Refund processed via Razorpay',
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
            console.error('Razorpay refund error:', error);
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
            if (this.config.environment === 'production') {
                const linkData = {
                    amount: Math.round(request.amount * 100),
                    currency: request.currency || 'INR',
                    description: request.metadata?.description || 'Payment to SmartPay',
                    customer: {
                        email: request.metadata?.email,
                        contact: request.metadata?.phone
                    },
                    notify: {
                        sms: true,
                        email: true
                    },
                    callback_url: `${this.config.baseUrl}/payment/callback`,
                    callback_method: 'get'
                };

                const response = await axios.post(
                    `${this.baseUrl}/payment_links`,
                    linkData,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader(),
                            'Content-Type': 'application/json'
                        }
                    }
                );

                return response.data.short_url;
            }

            // Simulation
            return `https://razorpay.com/payment/test_${Date.now()}`;

        } catch (error: any) {
            console.error('Razorpay payment link error:', error);
            throw new Error('Failed to generate payment link');
        }
    }

    /**
     * Verify Webhook Signature
     */
    verifyWebhookSignature(payload: any, signature: string): boolean {
        try {
            const expectedSignature = crypto
                .createHmac('sha256', this.config.webhookSecret || '')
                .update(JSON.stringify(payload))
                .digest('hex');

            return crypto.timingSafeEqual(
                Buffer.from(signature),
                Buffer.from(expectedSignature)
            );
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
            const event = payload.event;
            const paymentData = payload.payload.payment.entity;

            const status = paymentData.status === 'captured'
                ? PaymentStatus.SUCCESS
                : paymentData.status === 'failed'
                    ? PaymentStatus.FAILED
                    : PaymentStatus.PENDING;

            return {
                success: status === PaymentStatus.SUCCESS,
                gatewayType: this.gatewayType,
                transactionId: paymentData.notes?.transactionId || paymentData.id,
                gatewayTransactionId: paymentData.id,
                status,
                amount: paymentData.amount / 100,
                currency: paymentData.currency,
                message: `Webhook: ${event}`,
                timestamp: new Date(),
                metadata: {
                    event,
                    paymentData
                }
            };
        } catch (error: any) {
            console.error('Razorpay webhook handling error:', error);
            throw new Error('Webhook processing failed');
        }
    }

    /**
     * Health Check
     */
    async healthCheck(): Promise<boolean> {
        try {
            if (this.config.environment === 'production') {
                const response = await axios.get(
                    `${this.baseUrl}/payments`,
                    {
                        headers: {
                            'Authorization': this.getAuthHeader()
                        },
                        params: {
                            count: 1
                        }
                    }
                );
                return response.status === 200;
            }
            return true; // Always healthy in test mode
        } catch (error) {
            console.error('Razorpay health check failed:', error);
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
            gatewayTransactionId: `rzp_test_${Date.now()}`,
            gatewayOrderId: `order_${Date.now()}`,
            status: isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED,
            amount: request.amount,
            currency: request.currency || 'INR',
            message: isSuccess ? message : 'Payment failed (simulated)',
            timestamp: new Date(),
            metadata: request.metadata
        };
    }
}
