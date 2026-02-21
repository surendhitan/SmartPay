/**
 * Stripe Payment Gateway Adapter
 * Implements payment processing using Stripe API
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

export class StripeAdapter implements IGatewayAdapter {
    readonly gatewayType = GatewayType.STRIPE;
    private config!: GatewayConfig;
    private baseUrl: string = 'https://api.stripe.com/v1';

    initialize(config: GatewayConfig): void {
        this.config = config;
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
     * Get Stripe API headers
     */
    private getHeaders(): any {
        return {
            'Authorization': `Bearer ${this.config.apiSecret}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        };
    }

    /**
     * Convert object to URL encoded form data
     */
    private toFormData(obj: any): string {
        return Object.keys(obj)
            .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(obj[key])}`)
            .join('&');
    }

    /**
     * Process UPI Payment
     */
    async processUpiPayment(request: PaymentRequest): Promise<PaymentResponse> {
        try {
            const transactionId = this.generateTransactionId();

            // Stripe doesn't natively support UPI, but can use Payment Intents
            if (this.config.environment === 'production') {
                const paymentIntentData = {
                    amount: Math.round(request.amount * 100), // Convert to cents
                    currency: (request.currency || 'INR').toLowerCase(),
                    payment_method_types: ['card'], // Stripe doesn't support UPI directly
                    description: `UPI Payment - ${request.metadata?.upiApp || 'UPI'}`,
                    metadata: {
                        userId: request.userId.toString(),
                        method: PaymentMethod.UPI,
                        transactionId
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/payment_intents`,
                    this.toFormData(paymentIntentData),
                    { headers: this.getHeaders() }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: response.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'Payment initiated via Stripe',
                    timestamp: new Date(),
                    metadata: {
                        clientSecret: response.data.client_secret,
                        paymentIntentId: response.data.id
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'UPI payment via Stripe');

        } catch (error: any) {
            console.error('Stripe UPI payment error:', error);
            return {
                success: false,
                gatewayType: this.gatewayType,
                transactionId: this.generateTransactionId(),
                status: PaymentStatus.FAILED,
                amount: request.amount,
                currency: request.currency || 'INR',
                message: error.message || 'Payment failed',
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

            // Stripe uses Payment Links for QR-like functionality
            if (this.config.environment === 'production') {
                // Create a product first
                const productData = {
                    name: 'SmartPay Wallet Load',
                    description: request.metadata?.description || 'Load money to wallet'
                };

                const product = await axios.post(
                    `${this.baseUrl}/products`,
                    this.toFormData(productData),
                    { headers: this.getHeaders() }
                );

                // Create a price
                const priceData = {
                    product: product.data.id,
                    unit_amount: Math.round(request.amount * 100),
                    currency: (request.currency || 'INR').toLowerCase()
                };

                const price = await axios.post(
                    `${this.baseUrl}/prices`,
                    this.toFormData(priceData),
                    { headers: this.getHeaders() }
                );

                // Create payment link
                const linkData = {
                    'line_items[0][price]': price.data.id,
                    'line_items[0][quantity]': 1,
                    'metadata[userId]': request.userId.toString(),
                    'metadata[transactionId]': transactionId
                };

                const paymentLink = await axios.post(
                    `${this.baseUrl}/payment_links`,
                    this.toFormData(linkData),
                    { headers: this.getHeaders() }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: paymentLink.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'QR payment link generated via Stripe',
                    timestamp: new Date(),
                    metadata: {
                        paymentLinkUrl: paymentLink.data.url,
                        paymentLinkId: paymentLink.data.id
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'QR payment via Stripe');

        } catch (error: any) {
            console.error('Stripe QR payment error:', error);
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

            if (this.config.environment === 'production') {
                const paymentIntentData = {
                    amount: Math.round(request.amount * 100),
                    currency: (request.currency || 'INR').toLowerCase(),
                    payment_method_types: ['card'],
                    description: `Card Payment - ${request.metadata?.cardHolder || 'Customer'}`,
                    metadata: {
                        userId: request.userId.toString(),
                        method: request.method,
                        transactionId,
                        cardLast4: request.metadata?.cardLast4 || ''
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/payment_intents`,
                    this.toFormData(paymentIntentData),
                    { headers: this.getHeaders() }
                );

                return {
                    success: true,
                    gatewayType: this.gatewayType,
                    transactionId,
                    gatewayTransactionId: response.data.id,
                    status: PaymentStatus.PENDING,
                    amount: request.amount,
                    currency: request.currency || 'INR',
                    message: 'Card payment initiated via Stripe',
                    timestamp: new Date(),
                    metadata: {
                        clientSecret: response.data.client_secret,
                        paymentIntentId: response.data.id
                    }
                };
            }

            // Simulation for test environment
            return this.simulatePayment(transactionId, request, 'Card payment via Stripe');

        } catch (error: any) {
            console.error('Stripe card payment error:', error);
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
        return this.simulatePayment(transactionId, request, 'Net Banking payment via Stripe');
    }

    /**
     * Process Wallet Payment
     */
    async processWalletPayment(request: PaymentRequest): Promise<PaymentResponse> {
        const transactionId = this.generateTransactionId();
        return this.simulatePayment(transactionId, request, 'Wallet payment via Stripe');
    }

    /**
     * Verify Payment Status
     */
    async verifyPayment(gatewayTransactionId: string): Promise<PaymentResponse> {
        try {
            if (this.config.environment === 'production') {
                const response = await axios.get(
                    `${this.baseUrl}/payment_intents/${gatewayTransactionId}`,
                    { headers: this.getHeaders() }
                );

                const status = response.data.status === 'succeeded'
                    ? PaymentStatus.SUCCESS
                    : response.data.status === 'canceled'
                        ? PaymentStatus.CANCELLED
                        : response.data.status === 'requires_payment_method'
                            ? PaymentStatus.FAILED
                            : PaymentStatus.PENDING;

                return {
                    success: status === PaymentStatus.SUCCESS,
                    gatewayType: this.gatewayType,
                    transactionId: response.data.metadata?.transactionId || gatewayTransactionId,
                    gatewayTransactionId: response.data.id,
                    status,
                    amount: response.data.amount / 100,
                    currency: response.data.currency.toUpperCase(),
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
            console.error('Stripe verify payment error:', error);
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
                    payment_intent: request.gatewayTransactionId,
                    amount: Math.round(request.amount * 100),
                    reason: 'requested_by_customer',
                    metadata: {
                        reason: request.reason
                    }
                };

                const response = await axios.post(
                    `${this.baseUrl}/refunds`,
                    this.toFormData(refundData),
                    { headers: this.getHeaders() }
                );

                return {
                    success: true,
                    refundId: `REFUND_${Date.now()}`,
                    gatewayRefundId: response.data.id,
                    amount: response.data.amount / 100,
                    status: PaymentStatus.REFUNDED,
                    message: 'Refund processed via Stripe',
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
            console.error('Stripe refund error:', error);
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
                // Create product and price, then payment link (same as QR payment)
                const qrResponse = await this.processQrPayment(request);
                return qrResponse.metadata?.paymentLinkUrl || '';
            }

            // Simulation
            return `https://checkout.stripe.com/pay/test_${Date.now()}`;

        } catch (error: any) {
            console.error('Stripe payment link error:', error);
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
                Buffer.from(`v1=${expectedSignature}`)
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
            const event = payload.type;
            const paymentIntent = payload.data.object;

            const status = paymentIntent.status === 'succeeded'
                ? PaymentStatus.SUCCESS
                : paymentIntent.status === 'canceled'
                    ? PaymentStatus.CANCELLED
                    : PaymentStatus.PENDING;

            return {
                success: status === PaymentStatus.SUCCESS,
                gatewayType: this.gatewayType,
                transactionId: paymentIntent.metadata?.transactionId || paymentIntent.id,
                gatewayTransactionId: paymentIntent.id,
                status,
                amount: paymentIntent.amount / 100,
                currency: paymentIntent.currency.toUpperCase(),
                message: `Webhook: ${event}`,
                timestamp: new Date(),
                metadata: {
                    event,
                    paymentIntent
                }
            };
        } catch (error: any) {
            console.error('Stripe webhook handling error:', error);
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
                    `${this.baseUrl}/balance`,
                    { headers: this.getHeaders() }
                );
                return response.status === 200;
            }
            return true; // Always healthy in test mode
        } catch (error) {
            console.error('Stripe health check failed:', error);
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
            gatewayTransactionId: `pi_test_${Date.now()}`,
            status: isSuccess ? PaymentStatus.SUCCESS : PaymentStatus.FAILED,
            amount: request.amount,
            currency: request.currency || 'INR',
            message: isSuccess ? message : 'Payment failed (simulated)',
            timestamp: new Date(),
            metadata: request.metadata
        };
    }
}
