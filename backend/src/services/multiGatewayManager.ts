/**
 * Multi-Gateway Payment Manager
 * Manages multiple payment gateways and routes payments to the appropriate gateway
 */

import {
    IGatewayAdapter,
    GatewayType,
    GatewayConfig,
    PaymentRequest,
    PaymentResponse,
    RefundRequest,
    RefundResponse,
    PaymentMethod
} from './gateways/IGatewayAdapter';
import { RazorpayAdapter } from './gateways/RazorpayAdapter';
import { StripeAdapter } from './gateways/StripeAdapter';
import { PayUAdapter } from './gateways/PayUAdapter';

/**
 * Gateway Configuration from Environment Variables
 */
const GATEWAY_CONFIGS: Record<GatewayType, GatewayConfig> = {
    [GatewayType.RAZORPAY]: {
        apiKey: process.env.RAZORPAY_KEY_ID || 'rzp_test_demo',
        apiSecret: process.env.RAZORPAY_KEY_SECRET || 'demo_secret',
        webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret',
        environment: (process.env.PAYMENT_ENV as 'test' | 'production') || 'test'
    },
    [GatewayType.STRIPE]: {
        apiKey: process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_demo',
        apiSecret: process.env.STRIPE_SECRET_KEY || 'sk_test_demo',
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || 'whsec_demo',
        environment: (process.env.PAYMENT_ENV as 'test' | 'production') || 'test'
    },
    [GatewayType.PAYU]: {
        apiKey: process.env.PAYU_MERCHANT_KEY || 'demo_merchant',
        apiSecret: process.env.PAYU_MERCHANT_SALT || 'demo_salt',
        merchantId: process.env.PAYU_MERCHANT_ID || 'demo_id',
        webhookSecret: process.env.PAYU_WEBHOOK_SECRET || 'webhook_secret',
        environment: (process.env.PAYMENT_ENV as 'test' | 'production') || 'test',
        baseUrl: process.env.API_BASE_URL || 'http://localhost:3000'
    },
    [GatewayType.PHONEPE]: {
        apiKey: process.env.PHONEPE_MERCHANT_ID || 'demo_merchant',
        apiSecret: process.env.PHONEPE_SALT_KEY || 'demo_salt',
        environment: (process.env.PAYMENT_ENV as 'test' | 'production') || 'test'
    },
    [GatewayType.PAYTM]: {
        apiKey: process.env.PAYTM_MERCHANT_ID || 'demo_merchant',
        apiSecret: process.env.PAYTM_MERCHANT_KEY || 'demo_key',
        environment: (process.env.PAYMENT_ENV as 'test' | 'production') || 'test'
    }
};

/**
 * Gateway Priority Configuration
 * Determines which gateway to use based on payment method and availability
 */
const GATEWAY_PRIORITY: Record<PaymentMethod, GatewayType[]> = {
    [PaymentMethod.UPI]: [GatewayType.RAZORPAY, GatewayType.PAYU, GatewayType.PHONEPE],
    [PaymentMethod.QR_CODE]: [GatewayType.RAZORPAY, GatewayType.PAYU],
    [PaymentMethod.DEBIT_CARD]: [GatewayType.RAZORPAY, GatewayType.STRIPE, GatewayType.PAYU],
    [PaymentMethod.CREDIT_CARD]: [GatewayType.STRIPE, GatewayType.RAZORPAY, GatewayType.PAYU],
    [PaymentMethod.NET_BANKING]: [GatewayType.RAZORPAY, GatewayType.PAYU],
    [PaymentMethod.WALLET]: [GatewayType.RAZORPAY, GatewayType.PAYU]
};

export class MultiGatewayManager {
    private gateways: Map<GatewayType, IGatewayAdapter> = new Map();
    private activeGateway: GatewayType;
    private fallbackEnabled: boolean = true;

    constructor(defaultGateway: GatewayType = GatewayType.RAZORPAY) {
        this.activeGateway = defaultGateway;
        this.initializeGateways();
    }

    /**
     * Initialize all available payment gateways
     */
    private initializeGateways(): void {
        // Initialize Razorpay
        const razorpay = new RazorpayAdapter();
        razorpay.initialize(GATEWAY_CONFIGS[GatewayType.RAZORPAY]);
        this.gateways.set(GatewayType.RAZORPAY, razorpay);

        // Initialize Stripe
        const stripe = new StripeAdapter();
        stripe.initialize(GATEWAY_CONFIGS[GatewayType.STRIPE]);
        this.gateways.set(GatewayType.STRIPE, stripe);

        // Initialize PayU
        const payu = new PayUAdapter();
        payu.initialize(GATEWAY_CONFIGS[GatewayType.PAYU]);
        this.gateways.set(GatewayType.PAYU, payu);

        console.log(`✅ Initialized ${this.gateways.size} payment gateways`);
        console.log(`🎯 Active gateway: ${this.activeGateway}`);
    }

    /**
     * Get gateway adapter by type
     */
    private getGateway(gatewayType: GatewayType): IGatewayAdapter {
        const gateway = this.gateways.get(gatewayType);
        if (!gateway) {
            throw new Error(`Gateway ${gatewayType} not initialized`);
        }
        return gateway;
    }

    /**
     * Set active gateway
     */
    setActiveGateway(gatewayType: GatewayType): void {
        if (!this.gateways.has(gatewayType)) {
            throw new Error(`Gateway ${gatewayType} not available`);
        }
        this.activeGateway = gatewayType;
        console.log(`🔄 Switched to gateway: ${gatewayType}`);
    }

    /**
     * Get active gateway
     */
    getActiveGateway(): GatewayType {
        return this.activeGateway;
    }

    /**
     * Enable/disable fallback to alternative gateways
     */
    setFallbackEnabled(enabled: boolean): void {
        this.fallbackEnabled = enabled;
    }

    /**
     * Process payment with automatic gateway selection and fallback
     */
    async processPayment(
        request: PaymentRequest,
        preferredGateway?: GatewayType
    ): Promise<PaymentResponse> {
        const gatewayType = preferredGateway || this.activeGateway;
        const gateway = this.getGateway(gatewayType);

        try {
            // Route to appropriate payment method
            let response: PaymentResponse;

            switch (request.method) {
                case PaymentMethod.UPI:
                    response = await gateway.processUpiPayment(request);
                    break;
                case PaymentMethod.QR_CODE:
                    response = await gateway.processQrPayment(request);
                    break;
                case PaymentMethod.DEBIT_CARD:
                case PaymentMethod.CREDIT_CARD:
                    response = await gateway.processCardPayment(request);
                    break;
                case PaymentMethod.NET_BANKING:
                    response = await gateway.processNetBankingPayment(request);
                    break;
                case PaymentMethod.WALLET:
                    response = await gateway.processWalletPayment(request);
                    break;
                default:
                    throw new Error(`Unsupported payment method: ${request.method}`);
            }

            // If payment failed and fallback is enabled, try alternative gateways
            if (!response.success && this.fallbackEnabled) {
                console.log(`⚠️ Payment failed with ${gatewayType}, trying fallback...`);
                return await this.tryFallbackGateways(request, gatewayType);
            }

            return response;

        } catch (error: any) {
            console.error(`❌ Payment error with ${gatewayType}:`, error.message);

            // Try fallback if enabled
            if (this.fallbackEnabled) {
                return await this.tryFallbackGateways(request, gatewayType);
            }

            throw error;
        }
    }

    /**
     * Try alternative gateways as fallback
     */
    private async tryFallbackGateways(
        request: PaymentRequest,
        failedGateway: GatewayType
    ): Promise<PaymentResponse> {
        const priorityList = GATEWAY_PRIORITY[request.method] || [];
        const fallbackGateways = priorityList.filter(g => g !== failedGateway);

        for (const gatewayType of fallbackGateways) {
            if (!this.gateways.has(gatewayType)) {
                continue;
            }

            try {
                console.log(`🔄 Trying fallback gateway: ${gatewayType}`);
                const gateway = this.getGateway(gatewayType);

                let response: PaymentResponse;
                switch (request.method) {
                    case PaymentMethod.UPI:
                        response = await gateway.processUpiPayment(request);
                        break;
                    case PaymentMethod.QR_CODE:
                        response = await gateway.processQrPayment(request);
                        break;
                    case PaymentMethod.DEBIT_CARD:
                    case PaymentMethod.CREDIT_CARD:
                        response = await gateway.processCardPayment(request);
                        break;
                    case PaymentMethod.NET_BANKING:
                        response = await gateway.processNetBankingPayment(request);
                        break;
                    case PaymentMethod.WALLET:
                        response = await gateway.processWalletPayment(request);
                        break;
                    default:
                        continue;
                }

                if (response.success) {
                    console.log(`✅ Fallback successful with ${gatewayType}`);
                    return response;
                }
            } catch (error: any) {
                console.error(`❌ Fallback failed with ${gatewayType}:`, error.message);
                continue;
            }
        }

        // All gateways failed
        throw new Error('All payment gateways failed. Please try again later.');
    }

    /**
     * Verify payment status across gateways
     */
    async verifyPayment(
        transactionId: string,
        gatewayType?: GatewayType
    ): Promise<PaymentResponse> {
        const gateway = this.getGateway(gatewayType || this.activeGateway);
        return await gateway.verifyPayment(transactionId);
    }

    /**
     * Initiate refund
     */
    async initiateRefund(
        request: RefundRequest,
        gatewayType?: GatewayType
    ): Promise<RefundResponse> {
        const gateway = this.getGateway(gatewayType || this.activeGateway);
        return await gateway.initiateRefund(request);
    }

    /**
     * Generate payment link
     */
    async generatePaymentLink(
        request: PaymentRequest,
        gatewayType?: GatewayType
    ): Promise<string> {
        const gateway = this.getGateway(gatewayType || this.activeGateway);
        return await gateway.generatePaymentLink(request);
    }

    /**
     * Handle webhook from any gateway
     */
    async handleWebhook(
        gatewayType: GatewayType,
        payload: any,
        signature: string
    ): Promise<PaymentResponse> {
        const gateway = this.getGateway(gatewayType);

        // Verify signature first
        const isValid = gateway.verifyWebhookSignature(payload, signature);
        if (!isValid) {
            throw new Error('Invalid webhook signature');
        }

        return await gateway.handleWebhook(payload);
    }

    /**
     * Check health of all gateways
     */
    async healthCheckAll(): Promise<Record<GatewayType, boolean>> {
        const results: Record<string, boolean> = {};

        for (const [type, gateway] of this.gateways) {
            try {
                results[type] = await gateway.healthCheck();
            } catch (error) {
                results[type] = false;
            }
        }

        return results as Record<GatewayType, boolean>;
    }

    /**
     * Get available gateways for a payment method
     */
    getAvailableGateways(method: PaymentMethod): GatewayType[] {
        const priorityList = GATEWAY_PRIORITY[method] || [];
        return priorityList.filter(g => this.gateways.has(g));
    }

    /**
     * Get gateway statistics
     */
    getGatewayStats(): {
        total: number;
        active: GatewayType;
        available: GatewayType[];
        fallbackEnabled: boolean;
    } {
        return {
            total: this.gateways.size,
            active: this.activeGateway,
            available: Array.from(this.gateways.keys()),
            fallbackEnabled: this.fallbackEnabled
        };
    }
}

// Export singleton instance
export const multiGatewayManager = new MultiGatewayManager();

// Export types and enums
export { GatewayType, PaymentMethod, PaymentStatus } from './gateways/IGatewayAdapter';
export type { PaymentRequest, PaymentResponse, RefundRequest, RefundResponse } from './gateways/IGatewayAdapter';
