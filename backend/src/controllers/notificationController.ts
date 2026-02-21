import { Request, Response } from 'express';
import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// Get all notifications (History)
export const getNotifications = async (req: Request, res: Response) => {
    try {
        const [notifications] = await pool.query<RowDataPacket[]>(`
            SELECT * FROM admin_notifications 
            ORDER BY createdAt DESC 
            LIMIT 50
        `);

        // Format for frontend
        const formattedNotifications = notifications.map(n => ({
            id: n.id,
            title: n.title,
            message: n.message,
            status: n.status,
            recipientCount: n.recipientCount,
            time: new Date(n.sentAt).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: 'numeric',
                hour12: true
            })
        }));

        res.json({ success: true, notifications: formattedNotifications });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
    }
};

// Send a new notification
export const sendNotification = async (req: Request, res: Response) => {
    const { title, message, sendToAll, userIds } = req.body;
    const adminId = (req as any).user?.id || 1; // Default to 1 if auth middleware not fully wired

    if (!title || !message) {
        return res.status(400).json({ success: false, message: 'Title and message are required' });
    }

    try {
        // Calculate recipient count
        let recipientCount = 0;
        if (sendToAll) {
            const [users] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) as count FROM users WHERE isActive = 1');
            recipientCount = users[0].count;
        } else {
            recipientCount = userIds?.length || 0;
        }

        // Insert into admin_notifications
        const [result] = await pool.query<ResultSetHeader>(`
            INSERT INTO admin_notifications 
            (title, message, type, targetType, recipientCount, status, createdBy)
            VALUES (?, ?, 'manual', ?, ?, 'sent', ?)
        `, [
            title,
            message,
            sendToAll ? 'all' : 'specific',
            recipientCount,
            adminId
        ]);

        // TODO: Integrate actual Push Notification Service (FCM/OneSignal) here
        // For now, we assume success instantly.

        res.json({
            success: true,
            message: 'Notification sent successfully',
            recipientCount
        });
    } catch (error) {
        console.error('Error sending notification:', error);
        res.status(500).json({ success: false, message: 'Failed to send notification' });
    }
};

// Get notification settings
export const getNotificationSettings = async (req: Request, res: Response) => {
    try {
        const [settings] = await pool.query<RowDataPacket[]>('SELECT * FROM admin_notification_settings');

        const settingsMap: any = {};
        settings.forEach(s => {
            settingsMap[s.settingKey] = {
                enabled: s.isEnabled,
                template: s.template
            };
        });

        res.json({ success: true, settings: settingsMap });
    } catch (error) {
        console.error('Error fetching settings:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch settings' });
    }
};

// Update notification settings
export const updateNotificationSettings = async (req: Request, res: Response) => {
    const settings = req.body; // Expects object with keys matching settingKeys

    try {
        const connection = await pool.getConnection();
        await connection.beginTransaction();

        try {
            for (const [key, data] of Object.entries(settings)) {
                const { enabled, template } = data as any;

                let query = 'UPDATE admin_notification_settings SET ';
                const params: any[] = [];
                const updates: string[] = [];

                if (enabled !== undefined) {
                    updates.push('isEnabled = ?');
                    params.push(enabled);
                }
                if (template !== undefined) {
                    updates.push('template = ?');
                    params.push(template);
                }

                if (updates.length > 0) {
                    query += updates.join(', ') + ' WHERE settingKey = ?';
                    params.push(key);
                    await connection.query(query, params);
                }
            }

            await connection.commit();
            res.json({ success: true, message: 'Settings updated successfully' });
        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Error updating settings:', error);
        res.status(500).json({ success: false, message: 'Failed to update settings' });
    }
};
// ============================================================================
// GET UNREAD NOTIFICATIONS COUNT FOR USER
// ============================================================================
export const getUnreadNotificationsCount = async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId is required'
            });
        }

        // For now, mock unread count - can be enhanced with user_notifications table
        // This would track which notifications each user has read/unread
        const [notifications]: any = await pool.query(
            `SELECT COUNT(*) as unread_count FROM admin_notifications 
             WHERE status = 'sent' 
             AND sentAt > DATE_SUB(NOW(), INTERVAL 7 DAY)`,
            []
        );

        const unreadCount = notifications[0]?.unread_count || 0;

        res.json({
            success: true,
            userId: userId,
            count: Math.min(unreadCount, 9), // Cap at 9 for display
            hasUnread: unreadCount > 0
        });
    } catch (error) {
        console.error('Error fetching unread notifications count:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch unread notifications count',
            count: 0
        });
    }
};

// ============================================================================
// GET USER NOTIFICATIONS
// ============================================================================
export const getUserNotifications = async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        const limit = parseInt(req.query.limit as string) || 20;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'userId is required'
            });
        }

        // Get recent notifications sent to all users
        const [notifications]: any = await pool.query(
            `SELECT 
                id,
                title,
                message,
                type,
                status,
                sentAt,
                recipientCount
             FROM admin_notifications 
             WHERE (targetType = 'all' OR targetType IS NULL)
             AND status = 'sent'
             ORDER BY sentAt DESC 
             LIMIT ?`,
            [limit]
        );

        const formattedNotifications = notifications.map((n: any) => ({
            id: n.id,
            title: n.title,
            message: n.message,
            type: n.type,
            timestamp: n.sentAt,
            read: false // Default to unread - can be tracked separately
        }));

        res.json({
            success: true,
            userId: userId,
            count: formattedNotifications.length,
            notifications: formattedNotifications
        });
    } catch (error) {
        console.error('Error fetching user notifications:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user notifications',
            notifications: []
        });
    }
};