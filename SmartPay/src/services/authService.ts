import AsyncStorage from '@react-native-async-storage/async-storage';
import apiService, { ApiResponse } from './apiService';

/**
 * Authentication Service
 * Handles user authentication, registration, and session management
 */

// User Types
export interface User {
    id: number;
    fullName: string;
    name?: string; // Alias for fullName
    email: string;
    phone?: string;
    phoneNumber?: string;
    vpa?: string;
    role?: 'user' | 'admin';
    walletBalance?: number;
    balance?: number;
    walletId?: string;
    profilePicture?: string;
    kycStatus?: string;
    isEmailVerified?: boolean;
    isPhoneVerified?: boolean;
    hasTpin?: boolean;
    totalRewards?: number;
    createdAt?: string;
}

export interface LoginCredentials {
    email?: string;
    phone?: string;
    password: string;
}

export interface RegisterData {
    name: string;
    fullName?: string;
    email: string;
    phone: string;
    phoneNumber?: string;
    password: string;
    confirmPassword?: string;
    vpa?: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    token?: string;
    user?: User;
    admin?: User; // Admin data when logging in as admin
    role?: 'user' | 'admin';
    blockchainVerified?: boolean;
    blockchainHash?: string;
}

export interface RegisterResponse {
    success: boolean;
    message: string;
    userId?: number;
}

export interface ChangePasswordData {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}

class AuthService {
    private currentUser: User | null = null;

    /**
     * Login user
     */
    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        try {
            const response = await apiService.post<LoginResponse>('/auth/login', credentials);

            if (response.success && response.token) {
                // Save auth token
                await apiService.setAuthToken(response.token);

                // Save user data
                if (response.user) {
                    await this.saveUser(response.user);
                    this.currentUser = response.user;
                }
            }

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Login failed');
        }
    }

    /**
     * Login admin
     */
    async loginAdmin(credentials: LoginCredentials): Promise<LoginResponse> {
        try {
            const response = await apiService.post<LoginResponse>('/auth/admin/login', credentials);

            if (response.success && response.token) {
                // Save auth token
                await apiService.setAuthToken(response.token);

                // Save user data
                if (response.user) {
                    await this.saveUser(response.user);
                    this.currentUser = response.user;
                }
            }

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Admin login failed');
        }
    }

    /**
     * Register new user
     */
    async register(data: RegisterData): Promise<RegisterResponse> {
        try {
            const response = await apiService.post<RegisterResponse>('/auth/register', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Registration failed');
        }
    }

    /**
     * Logout user
     */
    async logout(): Promise<void> {
        try {
            // Call logout endpoint (if exists)
            try {
                await apiService.post('/auth/logout');
            } catch (error) {
                // Ignore logout endpoint errors
                console.warn('Logout endpoint error:', error);
            }

            // Clear auth token
            await apiService.clearAuthToken();

            // Clear user data
            await this.clearUser();
            this.currentUser = null;
        } catch (error) {
            console.error('Logout error:', error);
            throw error;
        }
    }

    /**
     * Get current user
     */
    async getCurrentUser(): Promise<User | null> {
        if (this.currentUser) {
            return this.currentUser;
        }

        try {
            const userData = await AsyncStorage.getItem('userData');
            if (userData) {
                this.currentUser = JSON.parse(userData);
                return this.currentUser;
            }
        } catch (error) {
            console.error('Error getting current user:', error);
        }

        return null;
    }

    /**
     * Refresh user data from server
     */
    async refreshUserData(): Promise<User | null> {
        try {
            const response = await apiService.get<ApiResponse<User>>('/user/profile');

            if (response.success && response.data) {
                await this.saveUser(response.data);
                this.currentUser = response.data;
                return response.data;
            }

            return null;
        } catch (error) {
            console.error('Error refreshing user data:', error);
            return null;
        }
    }

    /**
     * Update user profile
     */
    async updateProfile(data: Partial<User>): Promise<ApiResponse<User>> {
        try {
            const response = await apiService.put<ApiResponse<User>>('/user/profile', data);

            if (response.success && response.data) {
                await this.saveUser(response.data);
                this.currentUser = response.data;
            }

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Profile update failed');
        }
    }

    /**
     * Change password
     */
    async changePassword(data: ChangePasswordData): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/user/change-password', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Password change failed');
        }
    }

    /**
     * Verify TPIN
     */
    async verifyTPIN(tpin: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/user/verify-tpin', { tpin });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'TPIN verification failed');
        }
    }

    /**
     * Generate TPIN
     */
    async generateTPIN(tpin: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/user/generate-tpin', { tpin });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'TPIN generation failed');
        }
    }

    /**
     * Reset TPIN
     */
    async resetTPIN(data: { currentTPIN: string; newTPIN: string }): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/user/reset-tpin', data);
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'TPIN reset failed');
        }
    }

    /**
     * Check if user is authenticated
     */
    async isAuthenticated(): Promise<boolean> {
        const token = apiService.getAuthToken();
        const user = await this.getCurrentUser();
        return !!(token && user);
    }

    /**
     * Check if user is admin
     */
    async isAdmin(): Promise<boolean> {
        const user = await this.getCurrentUser();
        return user?.role === 'admin';
    }

    /**
     * Save user data to storage
     */
    private async saveUser(user: User): Promise<void> {
        try {
            await AsyncStorage.setItem('userData', JSON.stringify(user));
        } catch (error) {
            console.error('Error saving user data:', error);
        }
    }

    /**
     * Clear user data from storage
     */
    private async clearUser(): Promise<void> {
        try {
            await AsyncStorage.removeItem('userData');
        } catch (error) {
            console.error('Error clearing user data:', error);
        }
    }

    /**
     * Request password reset
     */
    async requestPasswordReset(email: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/auth/forgot-password', { email });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Password reset request failed');
        }
    }

    /**
     * Reset password with token
     */
    async resetPassword(token: string, newPassword: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/auth/reset-password', {
                token,
                newPassword,
            });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Password reset failed');
        }
    }

    /**
     * Verify email
     */
    async verifyEmail(token: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/auth/verify-email', { token });
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Email verification failed');
        }
    }

    /**
     * Resend verification email
     */
    async resendVerificationEmail(): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/auth/resend-verification');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Resend verification email failed');
        }
    }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
