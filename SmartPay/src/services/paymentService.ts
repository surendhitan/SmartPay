import apiService, { ApiResponse } from './apiService';

/**
 * Payment Service
 * Handles recharges, bill payments, and payment processing
 */

// Payment Types
export type PaymentCategory =
    | 'mobile_recharge'
    | 'dth_recharge'
    | 'broadband'
    | 'electricity'
    | 'water'
    | 'gas'
    | 'piped_gas'
    | 'fastag';

export type PaymentMethod = 'wallet' | 'upi' | 'card' | 'netbanking' | 'razorpay';

export interface MobileRechargeData {
    mobileNumber: string;
    operator: string;
    circle: string;
    amount: number;
    planId?: string;
    paymentMethod: PaymentMethod;
    tpin?: string;
}

export interface DTHRechargeData {
    subscriberId: string;
    operator: string;
    amount: number;
    planId?: string;
    paymentMethod: PaymentMethod;
    tpin?: string;
}

export interface BillPaymentData {
    category: PaymentCategory;
    billerId: string;
    consumerNumber: string;
    amount: number;
    paymentMethod: PaymentMethod;
    tpin?: string;
    additionalInfo?: Record<string, any>;
}

export interface RechargePlan {
    id: string;
    operator: string;
    amount: number;
    validity: string;
    description: string;
    benefits: string[];
    type: 'data' | 'voice' | 'combo' | 'topup';
}

export interface BillDetails {
    consumerNumber: string;
    consumerName: string;
    billAmount: number;
    dueDate: string;
    billDate: string;
    additionalInfo?: Record<string, any>;
}

export interface PaymentResponse {
    success: boolean;
    message: string;
    transactionId?: string;
    orderId?: string;
    status?: 'pending' | 'completed' | 'failed';
    amount?: number;
}

class PaymentService {
    /**
     * Mobile Recharge
     */
    async mobileRecharge(data: MobileRechargeData): Promise<PaymentResponse> {
        try {
            const response = await apiService.post<PaymentResponse>('/payments/mobile-recharge', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Mobile recharge failed');
        }
    }

    /**
     * Get mobile recharge plans
     */
    async getMobileRechargePlans(operator: string, circle: string): Promise<RechargePlan[]> {
        try {
            const response = await apiService.get<ApiResponse<RechargePlan[]>>(
                '/payments/mobile-recharge/plans',
                { params: { operator, circle } }
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get recharge plans');
        }
    }

    /**
     * DTH Recharge
     */
    async dthRecharge(data: DTHRechargeData): Promise<PaymentResponse> {
        try {
            const response = await apiService.post<PaymentResponse>('/payments/dth-recharge', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'DTH recharge failed');
        }
    }

    /**
     * Get DTH recharge plans
     */
    async getDTHRechargePlans(operator: string): Promise<RechargePlan[]> {
        try {
            const response = await apiService.get<ApiResponse<RechargePlan[]>>(
                '/payments/dth-recharge/plans',
                { params: { operator } }
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get DTH plans');
        }
    }

    /**
     * Fetch bill details
     */
    async fetchBillDetails(
        category: PaymentCategory,
        consumerNumber: string,
        billerId?: string
    ): Promise<BillDetails> {
        try {
            const response = await apiService.post<ApiResponse<BillDetails>>(
                '/payments/fetch-bill',
                {
                    category,
                    consumerNumber,
                    billerId,
                }
            );

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Failed to fetch bill details');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch bill details');
        }
    }

    /**
     * Pay bill
     */
    async payBill(data: BillPaymentData): Promise<PaymentResponse> {
        try {
            const response = await apiService.post<PaymentResponse>('/payments/pay-bill', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Bill payment failed');
        }
    }

    /**
     * Electricity Bill Payment
     */
    async payElectricityBill(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'electricity' });
    }

    /**
     * Water Bill Payment
     */
    async payWaterBill(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'water' });
    }

    /**
     * Gas Bill Payment
     */
    async payGasBill(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'gas' });
    }

    /**
     * Piped Gas Bill Payment
     */
    async payPipedGasBill(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'piped_gas' });
    }

    /**
     * Broadband Bill Payment
     */
    async payBroadbandBill(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'broadband' });
    }

    /**
     * FASTag Recharge
     */
    async fastagRecharge(data: BillPaymentData): Promise<PaymentResponse> {
        return this.payBill({ ...data, category: 'fastag' });
    }

    /**
     * Get operators list
     */
    async getOperators(category: 'mobile' | 'dth'): Promise<string[]> {
        try {
            const response = await apiService.get<ApiResponse<string[]>>(
                `/payments/operators/${category}`
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get operators');
        }
    }

    /**
     * Get circles list (for mobile recharge)
     */
    async getCircles(): Promise<string[]> {
        try {
            const response = await apiService.get<ApiResponse<string[]>>('/payments/circles');

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get circles');
        }
    }

    /**
     * Get billers list
     */
    async getBillers(category: PaymentCategory): Promise<Array<{ id: string; name: string }>> {
        try {
            const response = await apiService.get<ApiResponse<Array<{ id: string; name: string }>>>(
                `/payments/billers/${category}`
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get billers');
        }
    }

    /**
     * Verify payment status
     */
    async verifyPaymentStatus(transactionId: string): Promise<PaymentResponse> {
        try {
            const response = await apiService.get<PaymentResponse>(
                `/payments/verify/${transactionId}`
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to verify payment status');
        }
    }

    /**
     * Get payment history
     */
    async getPaymentHistory(
        category?: PaymentCategory,
        page: number = 1,
        limit: number = 20
    ): Promise<{
        payments: Array<{
            id: number;
            transactionId: string;
            category: PaymentCategory;
            amount: number;
            status: string;
            createdAt: string;
        }>;
        total: number;
    }> {
        try {
            const response = await apiService.get<ApiResponse<any>>('/payments/history', {
                params: { category, page, limit },
            });

            if (response.success && response.data) {
                return response.data;
            }

            return { payments: [], total: 0 };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get payment history');
        }
    }

    /**
     * Cancel payment
     */
    async cancelPayment(transactionId: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>(`/payments/cancel/${transactionId}`);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to cancel payment');
        }
    }

    /**
     * Get payment receipt
     */
    async getPaymentReceipt(transactionId: string): Promise<Blob> {
        try {
            const response = await apiService.get<Blob>(`/payments/receipt/${transactionId}`, {
                responseType: 'blob',
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get payment receipt');
        }
    }
}

// Export singleton instance
export const paymentService = new PaymentService();
export default paymentService;
