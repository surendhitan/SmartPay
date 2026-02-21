import apiService, { ApiResponse, PaginatedResponse } from './apiService';

/**
 * Loan Service
 * Handles loan applications, approvals, repayments, and loan management
 */

// Loan Types
export interface LoanType {
    id: string;
    name: string;
    description: string;
    minAmount: number;
    maxAmount: number;
    interestRate: number;
    tenure: number; // in months
    processingFee: number;
    features: string[];
    eligibility: string[];
}

export interface LoanApplication {
    loanTypeId: string;
    amount: number;
    tenure: number;
    purpose: string;
    employmentType: 'salaried' | 'self_employed' | 'business' | 'other';
    monthlyIncome: number;
    documents?: {
        idProof?: string;
        addressProof?: string;
        incomeProof?: string;
    };
}

export interface Loan {
    id: number;
    loanId: string;
    userId: number;
    loanType: string;
    amount: number;
    interestRate: number;
    tenure: number;
    emi: number;
    status: 'pending' | 'approved' | 'rejected' | 'disbursed' | 'closed';
    disbursedAmount?: number;
    outstandingAmount?: number;
    nextEmiDate?: string;
    appliedAt: string;
    approvedAt?: string;
    disbursedAt?: string;
}

export interface EMIDetails {
    loanId: string;
    emiAmount: number;
    emiNumber: number;
    totalEmis: number;
    dueDate: string;
    status: 'pending' | 'paid' | 'overdue';
    principal: number;
    interest: number;
}

export interface LoanRepayment {
    loanId: string;
    amount: number;
    paymentMethod: 'wallet' | 'razorpay' | 'upi';
    tpin?: string;
}

class LoanService {
    /**
     * Get available loan types
     */
    async getLoanTypes(): Promise<LoanType[]> {
        try {
            const response = await apiService.get<ApiResponse<LoanType[]>>('/loans/types');

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get loan types');
        }
    }

    /**
     * Get loan type by ID
     */
    async getLoanTypeById(loanTypeId: string): Promise<LoanType> {
        try {
            const response = await apiService.get<ApiResponse<LoanType>>(
                `/loans/types/${loanTypeId}`
            );

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Loan type not found');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get loan type');
        }
    }

    /**
     * Apply for a loan
     */
    async applyForLoan(application: LoanApplication): Promise<ApiResponse<{ loanId: string }>> {
        try {
            const response = await apiService.post<ApiResponse<{ loanId: string }>>(
                '/loans/apply',
                application
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Loan application failed');
        }
    }

    /**
     * Get user's loans
     */
    async getMyLoans(
        status?: string,
        page: number = 1,
        limit: number = 20
    ): Promise<PaginatedResponse<Loan>> {
        try {
            const response = await apiService.get<PaginatedResponse<Loan>>('/loans/my-loans', {
                params: { status, page, limit },
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get loans');
        }
    }

    /**
     * Get loan details by ID
     */
    async getLoanById(loanId: string): Promise<Loan> {
        try {
            const response = await apiService.get<ApiResponse<Loan>>(`/loans/${loanId}`);

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Loan not found');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get loan details');
        }
    }

    /**
     * Get EMI schedule for a loan
     */
    async getEMISchedule(loanId: string): Promise<EMIDetails[]> {
        try {
            const response = await apiService.get<ApiResponse<EMIDetails[]>>(
                `/loans/${loanId}/emi-schedule`
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get EMI schedule');
        }
    }

    /**
     * Get upcoming EMIs
     */
    async getUpcomingEMIs(): Promise<EMIDetails[]> {
        try {
            const response = await apiService.get<ApiResponse<EMIDetails[]>>('/loans/upcoming-emis');

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get upcoming EMIs');
        }
    }

    /**
     * Pay EMI
     */
    async payEMI(repayment: LoanRepayment): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/loans/pay-emi', repayment);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'EMI payment failed');
        }
    }

    /**
     * Prepay loan (full or partial)
     */
    async prepayLoan(loanId: string, amount: number, tpin?: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>(`/loans/${loanId}/prepay`, {
                amount,
                tpin,
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Loan prepayment failed');
        }
    }

    /**
     * Calculate EMI
     */
    async calculateEMI(
        amount: number,
        interestRate: number,
        tenure: number
    ): Promise<{
        emi: number;
        totalAmount: number;
        totalInterest: number;
    }> {
        try {
            const response = await apiService.post<
                ApiResponse<{
                    emi: number;
                    totalAmount: number;
                    totalInterest: number;
                }>
            >('/loans/calculate-emi', {
                amount,
                interestRate,
                tenure,
            });

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Failed to calculate EMI');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to calculate EMI');
        }
    }

    /**
     * Get loan eligibility
     */
    async checkEligibility(
        monthlyIncome: number,
        employmentType: string
    ): Promise<{
        eligible: boolean;
        maxLoanAmount: number;
        message: string;
    }> {
        try {
            const response = await apiService.post<
                ApiResponse<{
                    eligible: boolean;
                    maxLoanAmount: number;
                    message: string;
                }>
            >('/loans/check-eligibility', {
                monthlyIncome,
                employmentType,
            });

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Failed to check eligibility');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to check eligibility');
        }
    }

    /**
     * Get loan statement
     */
    async getLoanStatement(loanId: string): Promise<Blob> {
        try {
            const response = await apiService.get<Blob>(`/loans/${loanId}/statement`, {
                responseType: 'blob',
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get loan statement');
        }
    }

    /**
     * Upload loan documents
     */
    async uploadDocument(
        loanId: string,
        documentType: 'idProof' | 'addressProof' | 'incomeProof',
        file: any
    ): Promise<ApiResponse> {
        try {
            const response = await apiService.uploadFile(
                `/loans/${loanId}/upload-document`,
                file,
                'document',
                { documentType }
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to upload document');
        }
    }

    /**
     * Get loan repayment history
     */
    async getRepaymentHistory(loanId: string): Promise<
        Array<{
            id: number;
            amount: number;
            date: string;
            status: string;
            transactionId: string;
        }>
    > {
        try {
            const response = await apiService.get<ApiResponse<any>>(
                `/loans/${loanId}/repayment-history`
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get repayment history');
        }
    }

    /**
     * Request loan closure
     */
    async requestClosure(loanId: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>(`/loans/${loanId}/request-closure`);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to request loan closure');
        }
    }
}

// Export singleton instance
export const loanService = new LoanService();
export default loanService;
