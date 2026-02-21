/**
 * Payment Gateway Interface
 * All payment gateway adapters must implement this interface
 */

export enum GatewayType {
    RAZORPAY = 'RAZORPAY',
    STRIPE = 'STRIPE',
    PAYU = 'PAYU',
    PHONEPE = 'PHONEPE',
    PAYTM = 'PAYTM'
}

export enum PaymentStatus {
    PENDING = 'PENDING',
    PROCESSING = 'PROCESSING',
    SUCCESS = 'SUCCESS',
    FAILED = 'FAILED',
    REFUNDED = 'REFUNDED',
    CANCELLED = 'CANCELLED'
}

export enum PaymentMethod {
    UPI = 'UPI',
    QR_CODE = 'QR_CODE',
    DEBIT_CARD = 'DEBIT_CARD',
    CREDIT_CARD = 'CREDIT_CARD',
    NET_BANKING = 'NET_BANKING',
    WALLET = 'WALLET'
}

export interface PaymentRequest {
    userId: number;
    amount: number;
    currency?: string;
    method: PaymentMethod;
    orderId?: string;
    metadata?: {
        upiApp?: string;
        cardLast4?: string;
        cardHolder?: string;
        bankName?: string;
        email?: string;
        phone?: string;
        description?: string;
    };
}

export interface PaymentResponse {
    success: boolean;
    gatewayType: GatewayType;
    transactionId: string;
    gatewayTransactionId?: string;
    gatewayOrderId?: string;
    paymentId?: string;
    status: PaymentStatus;
    amount: number;
    currency: string;
    message: string;
    timestamp: Date;
    metadata?: any;
}

export interface RefundRequest {
    transactionId: string;
    gatewayTransactionId: string;
    amount: number;
    reason: string;
}

export interface RefundResponse {
    success: boolean;
    refundId: string;
    gatewayRefundId?: string;
    amount: number;
    status: PaymentStatus;
    message: string;
    timestamp: Date;
}

export interface GatewayConfig {
    apiKey: string;
    apiSecret: string;
    merchantId?: string;
    webhookSecret?: string;
    environment: 'test' | 'production';
    baseUrl?: string;
}

/**
 * Interface that all payment gateway adapters must implement
 */
export interface IGatewayAdapter {
    /**
     * Gateway type identifier
     */
    readonly gatewayType: GatewayType;

    /**
     * Initialize the gateway with configuration
     */
    initialize(config: GatewayConfig): void;

    /**
     * Process UPI payment
     */
    processUpiPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Process QR code payment
     */
    processQrPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Process card payment (Debit/Credit)
     */
    processCardPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Process net banking payment
     */
    processNetBankingPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Process wallet payment
     */
    processWalletPayment(request: PaymentRequest): Promise<PaymentResponse>;

    /**
     * Verify payment status
     */
    verifyPayment(transactionId: string): Promise<PaymentResponse>;

    /**
     * Initiate refund
     */
    initiateRefund(request: RefundRequest): Promise<RefundResponse>;

    /**
     * Generate payment link/URL
     */
    generatePaymentLink(request: PaymentRequest): Promise<string>;

    /**
     * Verify webhook signature
     */
    verifyWebhookSignature(payload: any, signature: string): boolean;

    /**
     * Handle webhook event
     */
    handleWebhook(payload: any): Promise<PaymentResponse>;

    /**
     * Check if gateway is available/healthy
     */
    healthCheck(): Promise<boolean>;
}
