import apiService, { ApiResponse, PaginatedResponse } from './apiService';

/**
 * Wallet Service
 * Handles wallet operations, balance, transactions, and money management
 */

// Wallet Types
export interface WalletInfo {
    id: number;
    userId: number;
    walletId: string;
    balance: number;
    status: 'active' | 'frozen' | 'suspended';
    monthlyLimit: number;
    currentMonthSpent: number;
    createdAt: string;
    updatedAt: string;
}

export interface Transaction {
    id: number;
    transactionId: string;
    userId: number;
    type: 'credit' | 'debit';
    category: string;
    amount: number;
    balance: number;
    description: string;
    status: 'pending' | 'completed' | 'failed' | 'cancelled';
    recipientName?: string;
    recipientPhone?: string;
    createdAt: string;
    updatedAt: string;
}

export interface LoadMoneyData {
    amount: number;
    paymentMethod: 'razorpay' | 'upi' | 'card' | 'netbanking';
    orderId?: string;
}

export interface SendMoneyData {
    recipientPhone: string;
    amount: number;
    description?: string;
    tpin: string;
}

export interface TransactionFilter {
    type?: 'credit' | 'debit' | 'all';
    category?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
}

class WalletService {
    /**
     * Get wallet information
     */
    async getWalletInfo(): Promise<WalletInfo> {
        try {
            const response = await apiService.get<ApiResponse<WalletInfo>>('/wallet/info');

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Failed to get wallet info');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get wallet info');
        }
    }

    /**
     * Get wallet balance
     */
    async getBalance(): Promise<number> {
        try {
            const response = await apiService.get<ApiResponse<{ balance: number }>>('/wallet/balance');

            if (response.success && response.data) {
                return response.data.balance;
            }

            throw new Error(response.message || 'Failed to get balance');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get balance');
        }
    }

    /**
     * Load money to wallet
     */
    async loadMoney(data: LoadMoneyData): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/load', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to load money');
        }
    }

    /**
     * Send money to another user
     */
    async sendMoney(data: SendMoneyData): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/send', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to send money');
        }
    }

    /**
     * Get transaction history
     */
    async getTransactions(filter?: TransactionFilter): Promise<PaginatedResponse<Transaction>> {
        try {
            const params = {
                type: filter?.type,
                category: filter?.category,
                status: filter?.status,
                startDate: filter?.startDate,
                endDate: filter?.endDate,
                page: filter?.page || 1,
                limit: filter?.limit || 20,
            };

            const response = await apiService.get<PaginatedResponse<Transaction>>(
                '/wallet/transactions',
                { params }
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get transactions');
        }
    }

    /**
     * Get transaction by ID
     */
    async getTransactionById(transactionId: string): Promise<Transaction> {
        try {
            const response = await apiService.get<ApiResponse<Transaction>>(
                `/wallet/transactions/${transactionId}`
            );

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Transaction not found');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get transaction');
        }
    }

    /**
     * Search transactions
     */
    async searchTransactions(query: string): Promise<Transaction[]> {
        try {
            const response = await apiService.get<ApiResponse<Transaction[]>>(
                '/wallet/transactions/search',
                { params: { q: query } }
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to search transactions');
        }
    }

    /**
     * Clear transaction history
     */
    async clearTransactionHistory(): Promise<ApiResponse> {
        try {
            const response = await apiService.delete<ApiResponse>('/wallet/transactions/clear');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to clear transaction history');
        }
    }

    /**
     * Download wallet statement
     */
    async downloadStatement(startDate: string, endDate: string): Promise<Blob> {
        try {
            const response = await apiService.get<Blob>('/wallet/statement', {
                params: { startDate, endDate },
                responseType: 'blob',
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to download statement');
        }
    }

    /**
     * Freeze wallet
     */
    async freezeWallet(): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/freeze');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to freeze wallet');
        }
    }

    /**
     * Unfreeze wallet
     */
    async unfreezeWallet(): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/unfreeze');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to unfreeze wallet');
        }
    }

    /**
     * Set monthly limit
     */
    async setMonthlyLimit(limit: number): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/set-limit', { limit });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to set monthly limit');
        }
    }

    /**
     * Get QR code for wallet
     */
    async getWalletQRCode(): Promise<string> {
        try {
            const response = await apiService.get<ApiResponse<{ qrCode: string }>>('/wallet/qr-code');

            if (response.success && response.data) {
                return response.data.qrCode;
            }

            throw new Error(response.message || 'Failed to get QR code');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get QR code');
        }
    }

    /**
     * Verify payment with QR code
     */
    async verifyQRPayment(qrData: string, amount: number, tpin: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/wallet/verify-qr-payment', {
                qrData,
                amount,
                tpin,
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to verify QR payment');
        }
    }

    /**
     * Get wallet statistics
     */
    async getWalletStats(): Promise<{
        totalCredits: number;
        totalDebits: number;
        totalTransactions: number;
        monthlySpent: number;
    }> {
        try {
            const response = await apiService.get<ApiResponse<any>>('/wallet/stats');

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Failed to get wallet stats');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get wallet stats');
        }
    }
}

// Export singleton instance
export const walletService = new WalletService();
export default walletService;
