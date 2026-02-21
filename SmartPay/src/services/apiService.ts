import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL, APP_CONFIG } from '../config';

/**
 * Centralized API Service for SmartPay Mobile App
 * Handles all HTTP requests with authentication, error handling, and retry logic
 */

// API Response Types
export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    error?: string;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

// Error Types
export class ApiError extends Error {
    constructor(
        public message: string,
        public statusCode?: number,
        public data?: any
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

class ApiService {
    private axiosInstance: AxiosInstance;
    private authToken: string | null = null;

    constructor() {
        // Create axios instance with default config
        this.axiosInstance = axios.create({
            baseURL: API_BASE_URL,
            timeout: APP_CONFIG.apiTimeout,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // Setup interceptors
        this.setupRequestInterceptor();
        this.setupResponseInterceptor();

        // Load auth token on initialization
        this.loadAuthToken();
    }

    /**
     * Load authentication token from storage
     */
    private async loadAuthToken(): Promise<void> {
        try {
            const token = await AsyncStorage.getItem('authToken');
            if (token) {
                this.authToken = token;
                this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            }
        } catch (error) {
            console.error('Error loading auth token:', error);
        }
    }

    /**
     * Set authentication token
     */
    public async setAuthToken(token: string): Promise<void> {
        try {
            this.authToken = token;
            this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            await AsyncStorage.setItem('authToken', token);
        } catch (error) {
            console.error('Error setting auth token:', error);
        }
    }

    /**
     * Clear authentication token
     */
    public async clearAuthToken(): Promise<void> {
        try {
            this.authToken = null;
            delete this.axiosInstance.defaults.headers.common['Authorization'];
            await AsyncStorage.removeItem('authToken');
        } catch (error) {
            console.error('Error clearing auth token:', error);
        }
    }

    /**
     * Get current auth token
     */
    public getAuthToken(): string | null {
        return this.authToken;
    }

    /**
     * Setup request interceptor
     */
    private setupRequestInterceptor(): void {
        this.axiosInstance.interceptors.request.use(
            async (config) => {
                // Add timestamp to prevent caching
                if (config.params) {
                    config.params._t = Date.now();
                } else {
                    config.params = { _t: Date.now() };
                }

                // Log request in development
                if (APP_CONFIG.features.enableLogging) {
                    console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
                    if (config.data) {
                        console.log('Request Data:', config.data);
                    }
                }

                return config;
            },
            (error) => {
                console.error('Request Interceptor Error:', error);
                return Promise.reject(error);
            }
        );
    }

    /**
     * Setup response interceptor
     */
    private setupResponseInterceptor(): void {
        this.axiosInstance.interceptors.response.use(
            (response: AxiosResponse) => {
                // Log response in development
                if (APP_CONFIG.features.enableLogging) {
                    console.log(`✅ API Response: ${response.config.url}`, response.data);
                }
                return response;
            },
            async (error: AxiosError) => {
                // Log error in development
                if (APP_CONFIG.features.enableLogging) {
                    console.error('❌ API Error:', error.message);
                    if (error.response) {
                        console.error('Error Response:', error.response.data);
                    }
                }

                // Handle specific error cases
                if (error.response) {
                    const { status, data } = error.response;

                    // Handle 401 Unauthorized - Token expired or invalid
                    if (status === 401) {
                        await this.handleUnauthorized();
                    }

                    // Handle 403 Forbidden
                    if (status === 403) {
                        throw new ApiError('Access forbidden', status, data);
                    }

                    // Handle 404 Not Found
                    if (status === 404) {
                        throw new ApiError('Resource not found', status, data);
                    }

                    // Handle 500 Server Error
                    if (status >= 500) {
                        throw new ApiError('Server error. Please try again later.', status, data);
                    }

                    // Generic error
                    const errorMessage = (data as any)?.message || (data as any)?.error || 'An error occurred';
                    throw new ApiError(errorMessage, status, data);
                }

                // Network error
                if (error.request && !error.response) {
                    throw new ApiError(
                        'Network error. Please check your internet connection.',
                        undefined,
                        error
                    );
                }

                // Other errors
                throw new ApiError(error.message || 'An unexpected error occurred');
            }
        );
    }

    /**
     * Handle unauthorized access (401)
     */
    private async handleUnauthorized(): Promise<void> {
        // Clear auth token
        await this.clearAuthToken();

        // Emit event for app to handle (e.g., navigate to login)
        // You can implement an event emitter or use a state management solution
        console.warn('Session expired. Please login again.');
    }

    /**
     * Generic GET request
     */
    public async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await this.axiosInstance.get<T>(url, config);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Generic POST request
     */
    public async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await this.axiosInstance.post<T>(url, data, config);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Generic PUT request
     */
    public async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await this.axiosInstance.put<T>(url, data, config);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Generic PATCH request
     */
    public async patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await this.axiosInstance.patch<T>(url, data, config);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Generic DELETE request
     */
    public async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
        try {
            const response = await this.axiosInstance.delete<T>(url, config);
            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Handle and format errors
     */
    private handleError(error: any): ApiError {
        if (error instanceof ApiError) {
            return error;
        }

        if (axios.isAxiosError(error)) {
            const message = error.response?.data?.message || error.message;
            return new ApiError(message, error.response?.status, error.response?.data);
        }

        return new ApiError(error.message || 'An unexpected error occurred');
    }

    /**
     * Upload file
     */
    public async uploadFile<T = any>(
        url: string,
        file: any,
        fieldName: string = 'file',
        additionalData?: Record<string, any>
    ): Promise<T> {
        try {
            const formData = new FormData();
            formData.append(fieldName, file);

            if (additionalData) {
                Object.keys(additionalData).forEach((key) => {
                    formData.append(key, additionalData[key]);
                });
            }

            const response = await this.axiosInstance.post<T>(url, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            return response.data;
        } catch (error) {
            throw this.handleError(error);
        }
    }

    /**
     * Check API health
     */
    public async checkHealth(): Promise<ApiResponse<{ status: string; timestamp?: string; uptime?: number }>> {
        try {
            // Health endpoint is at root, not under /api
            const healthUrl = API_BASE_URL.replace('/api', '/health');
            const response = await fetch(healthUrl, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.ok) {
                const data = await response.json();
                return {
                    success: true,
                    data: data,
                    message: 'Backend is healthy'
                };
            } else {
                return {
                    success: false,
                    message: 'Backend health check failed'
                };
            }
        } catch (error) {
            return {
                success: false,
                message: error instanceof ApiError ? error.message : 'Backend is not reachable'
            };
        }
    }

    /**
     * Retry request with exponential backoff
     */
    public async retryRequest<T>(
        requestFn: () => Promise<T>,
        maxRetries: number = 3,
        delay: number = 1000
    ): Promise<T> {
        let lastError: any;

        for (let i = 0; i < maxRetries; i++) {
            try {
                return await requestFn();
            } catch (error) {
                lastError = error;
                if (i < maxRetries - 1) {
                    // Wait before retrying with exponential backoff
                    await new Promise((resolve) => setTimeout(resolve, delay * Math.pow(2, i)));
                }
            }
        }

        throw lastError;
    }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
