import apiService, { ApiResponse, PaginatedResponse } from './apiService';

/**
 * Notification Service
 * Handles push notifications, in-app notifications, and notification preferences
 */

// Notification Types
export interface Notification {
    id: number;
    userId: number;
    title: string;
    message: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'transaction' | 'promotion';
    category?: string;
    isRead: boolean;
    data?: Record<string, any>;
    createdAt: string;
    readAt?: string;
}

export interface NotificationPreferences {
    pushNotifications: boolean;
    emailNotifications: boolean;
    smsNotifications: boolean;
    transactionAlerts: boolean;
    promotionalAlerts: boolean;
    securityAlerts: boolean;
    loanReminders: boolean;
    billReminders: boolean;
}

class NotificationService {
    /**
     * Get all notifications
     */
    async getNotifications(
        page: number = 1,
        limit: number = 20,
        unreadOnly: boolean = false
    ): Promise<PaginatedResponse<Notification>> {
        try {
            const response = await apiService.get<PaginatedResponse<Notification>>(
                '/notifications',
                {
                    params: { page, limit, unreadOnly },
                }
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get notifications');
        }
    }

    /**
     * Get unread notification count
     */
    async getUnreadCount(): Promise<number> {
        try {
            const response = await apiService.get<ApiResponse<{ count: number }>>(
                '/notifications/unread-count'
            );

            if (response.success && response.data) {
                return response.data.count;
            }

            return 0;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get unread count');
        }
    }

    /**
     * Mark notification as read
     */
    async markAsRead(notificationId: number): Promise<ApiResponse> {
        try {
            const response = await apiService.patch<ApiResponse>(
                `/notifications/${notificationId}/read`
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to mark notification as read');
        }
    }

    /**
     * Mark all notifications as read
     */
    async markAllAsRead(): Promise<ApiResponse> {
        try {
            const response = await apiService.patch<ApiResponse>('/notifications/mark-all-read');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to mark all notifications as read');
        }
    }

    /**
     * Delete notification
     */
    async deleteNotification(notificationId: number): Promise<ApiResponse> {
        try {
            const response = await apiService.delete<ApiResponse>(
                `/notifications/${notificationId}`
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to delete notification');
        }
    }

    /**
     * Clear all notifications
     */
    async clearAllNotifications(): Promise<ApiResponse> {
        try {
            const response = await apiService.delete<ApiResponse>('/notifications/clear-all');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to clear all notifications');
        }
    }

    /**
     * Get notification preferences
     */
    async getPreferences(): Promise<NotificationPreferences> {
        try {
            const response = await apiService.get<ApiResponse<NotificationPreferences>>(
                '/notifications/preferences'
            );

            if (response.success && response.data) {
                return response.data;
            }

            // Return default preferences
            return {
                pushNotifications: true,
                emailNotifications: true,
                smsNotifications: true,
                transactionAlerts: true,
                promotionalAlerts: false,
                securityAlerts: true,
                loanReminders: true,
                billReminders: true,
            };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get notification preferences');
        }
    }

    /**
     * Update notification preferences
     */
    async updatePreferences(preferences: Partial<NotificationPreferences>): Promise<ApiResponse> {
        try {
            const response = await apiService.put<ApiResponse>(
                '/notifications/preferences',
                preferences
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to update notification preferences');
        }
    }

    /**
     * Register device for push notifications
     */
    async registerDevice(deviceToken: string, platform: 'ios' | 'android'): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/notifications/register-device', {
                deviceToken,
                platform,
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to register device');
        }
    }

    /**
     * Unregister device from push notifications
     */
    async unregisterDevice(deviceToken: string): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/notifications/unregister-device', {
                deviceToken,
            });

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to unregister device');
        }
    }

    /**
     * Send test notification
     */
    async sendTestNotification(): Promise<ApiResponse> {
        try {
            const response = await apiService.post<ApiResponse>('/notifications/test');
            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to send test notification');
        }
    }

    /**
     * Get notification by ID
     */
    async getNotificationById(notificationId: number): Promise<Notification> {
        try {
            const response = await apiService.get<ApiResponse<Notification>>(
                `/notifications/${notificationId}`
            );

            if (response.success && response.data) {
                return response.data;
            }

            throw new Error(response.message || 'Notification not found');
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get notification');
        }
    }

    /**
     * Search notifications
     */
    async searchNotifications(query: string): Promise<Notification[]> {
        try {
            const response = await apiService.get<ApiResponse<Notification[]>>(
                '/notifications/search',
                {
                    params: { q: query },
                }
            );

            if (response.success && response.data) {
                return response.data;
            }

            return [];
        } catch (error: any) {
            throw new Error(error.message || 'Failed to search notifications');
        }
    }

    /**
     * Get notifications by type
     */
    async getNotificationsByType(
        type: Notification['type'],
        page: number = 1,
        limit: number = 20
    ): Promise<PaginatedResponse<Notification>> {
        try {
            const response = await apiService.get<PaginatedResponse<Notification>>(
                '/notifications/by-type',
                {
                    params: { type, page, limit },
                }
            );

            return response;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to get notifications by type');
        }
    }
}

// Export singleton instance
export const notificationService = new NotificationService();
export default notificationService;
