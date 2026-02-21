import pool from './config/db';

const createNotificationTables = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Database connected for notification tables setup.');

        // ============================================================================
        // ADMIN NOTIFICATIONS TABLE
        // ============================================================================
        await connection.query(`
            CREATE TABLE IF NOT EXISTS admin_notifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                type ENUM('manual', 'system', 'promotion', 'alert') DEFAULT 'manual',
                targetType ENUM('all', 'specific', 'segment') DEFAULT 'all',
                recipientCount INT DEFAULT 0,
                status ENUM('draft', 'scheduled', 'sent', 'failed') DEFAULT 'sent',
                sentAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                createdBy INT,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_status (status),
                INDEX idx_createdAt (createdAt)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_notifications table ready.');

        // ============================================================================
        // ADMIN NOTIFICATION SETTINGS TABLE
        // ============================================================================
        await connection.query(`
            CREATE TABLE IF NOT EXISTS admin_notification_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                settingKey VARCHAR(100) UNIQUE NOT NULL,
                settingValue VARCHAR(255),
                isEnabled BOOLEAN DEFAULT TRUE,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_notification_settings table ready.');

        // Seed default settings if not exists
        const defaultSettings = [
            { key: 'autoNotifyNewUser', value: 'true', enabled: true },
            { key: 'autoNotifyTransaction', value: 'true', enabled: true },
            { key: 'autoNotifyLowBalance', value: 'false', enabled: false },
            { key: 'autoNotifyPromotion', value: 'true', enabled: true }
        ];

        for (const setting of defaultSettings) {
            await connection.query(`
                INSERT IGNORE INTO admin_notification_settings (settingKey, settingValue, isEnabled)
                VALUES (?, ?, ?)
            `, [setting.key, setting.value, setting.enabled]);
        }
        console.log('✅ Default notification settings seeded.');

        connection.release();
        console.log('✅ Notification tables initialization complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing notification tables:', error);
        process.exit(1);
    }
};

createNotificationTables();
