import pool from './config/db';

const initDB = async () => {
    try {
        // const connection = await pool.getConnection(); // Use pool directly
        console.log('Database connected successfully.');

        // ============================================================================
        // ADMINS TABLE - Pre-seeded accounts with built-in credentials
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admins (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullName VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                profilePicture VARCHAR(500),
                role ENUM('super_admin', 'admin', 'support') DEFAULT 'admin',
                isActive BOOLEAN DEFAULT TRUE,
                lastLoginAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_email (email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ Admins table ready.');

        // ============================================================================
        // USERS TABLE - Created through registration
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullName VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phoneNumber VARCHAR(20) UNIQUE,
                password VARCHAR(255) NOT NULL,
                vpa VARCHAR(255) UNIQUE NOT NULL COMMENT 'Virtual Payment Address (UPI ID)',
                balance DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
                profilePicture VARCHAR(500),
                kycStatus ENUM('pending', 'submitted', 'verified', 'rejected') DEFAULT 'pending',
                isActive BOOLEAN DEFAULT TRUE,
                isEmailVerified BOOLEAN DEFAULT FALSE,
                isPhoneVerified BOOLEAN DEFAULT FALSE,
                lastLoginAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                otpCode VARCHAR(6),
                otpExpiresAt DATETIME,
                
                INDEX idx_email (email),
                INDEX idx_vpa (vpa),
                INDEX idx_phoneNumber (phoneNumber)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ Users table ready.');

        // ============================================================================
        // TRANSACTIONS TABLE
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS transactions (
                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                transactionId VARCHAR(100) UNIQUE NOT NULL,
                senderId INT NOT NULL,
                recipientId INT,
                recipientVpa VARCHAR(255),
                amount DECIMAL(15, 2) NOT NULL,
                fee DECIMAL(15, 2) DEFAULT 0.00,
                totalAmount DECIMAL(15, 2) NOT NULL,
                currency VARCHAR(3) DEFAULT 'INR',
                type ENUM('p2p', 'load_money', 'bill_payment', 'merchant', 'withdrawal') NOT NULL,
                category ENUM('income', 'expense', 'transfer') NOT NULL,
                status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
                paymentMethod VARCHAR(50) NOT NULL,
                paymentProvider VARCHAR(50),
                title VARCHAR(255) NOT NULL,
                description TEXT,
                note TEXT,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                completedAt TIMESTAMP NULL,
                
                INDEX idx_transactionId (transactionId),
                INDEX idx_senderId (senderId),
                INDEX idx_recipientId (recipientId),
                INDEX idx_status (status),
                INDEX idx_createdAt (createdAt),
                
                FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ Transactions table ready.');

        // ============================================================================
        // ADMIN NOTIFICATIONS TABLE
        // ============================================================================
        await pool.query(`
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
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admin_notification_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                settingKey VARCHAR(100) UNIQUE NOT NULL,
                settingValue VARCHAR(255),
                template TEXT,
                isEnabled BOOLEAN DEFAULT TRUE,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_notification_settings table ready.');

        // Seed default settings if not exists
        const defaultSettings = [
            { key: 'autoNotifyNewUser', value: 'true', template: 'Welcome to SmartPay! We are excited to have you on board.', enabled: true },
            { key: 'autoNotifyTransaction', value: 'true', template: 'Your transaction of ₹{amount} was successful.', enabled: true },
            { key: 'autoNotifyLowBalance', value: 'false', template: 'Alert: Your balance is low (₹{balance}). Please load money.', enabled: false },
            { key: 'autoNotifyPromotion', value: 'true', template: 'Special Offer: Get 5% cashback on your next recharge!', enabled: true }
        ];

        for (const setting of defaultSettings) {
            await pool.query(`
                INSERT IGNORE INTO admin_notification_settings (settingKey, settingValue, template, isEnabled)
                VALUES (?, ?, ?, ?)
            `, [setting.key, setting.value, setting.template, setting.enabled]);
        }
        console.log('✅ Default notification settings seeded.');

        // ============================================================================
        // ADMIN SECURITY SETTINGS TABLE
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admin_security_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                adminId INT NOT NULL,
                twoFactorEnabled BOOLEAN DEFAULT FALSE,
                loginNotifications BOOLEAN DEFAULT TRUE,
                sessionTimeout BOOLEAN DEFAULT TRUE,
                ipWhitelist BOOLEAN DEFAULT FALSE,
                activityLogging BOOLEAN DEFAULT TRUE,
                lastUpdatedBy INT,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_adminId (adminId),
                FOREIGN KEY (adminId) REFERENCES admins(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_security_settings table ready.');

        // ============================================================================
        // ADMIN ACTIVITY LOGS TABLE
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admin_activity_logs (
                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                adminId INT NOT NULL,
                action VARCHAR(255) NOT NULL,
                module VARCHAR(100),
                details TEXT,
                ipAddress VARCHAR(45),
                userAgent VARCHAR(255),
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_adminId (adminId),
                INDEX idx_createdAt (createdAt),
                FOREIGN KEY (adminId) REFERENCES admins(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_activity_logs table ready.');

        // ============================================================================
        // ADMIN SAVED REPORTS TABLE
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS admin_saved_reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                adminId INT NOT NULL,
                reportName VARCHAR(255) NOT NULL,
                reportType VARCHAR(50) NOT NULL,
                format ENUM('pdf', 'csv', 'excel') DEFAULT 'pdf',
                parameters TEXT COMMENT 'JSON string of filters/parameters',
                fileUrl VARCHAR(500),
                status ENUM('pending', 'generated', 'failed') DEFAULT 'pending',
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_adminId (adminId),
                FOREIGN KEY (adminId) REFERENCES admins(id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ admin_saved_reports table ready.');

        // ============================================================================
        // SUPPORT TABLES
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS faqs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                question VARCHAR(255) NOT NULL,
                answer TEXT NOT NULL,
                category VARCHAR(50) DEFAULT 'General',
                isPublished BOOLEAN DEFAULT TRUE,
                displayOrder INT DEFAULT 0,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_category (category),
                INDEX idx_isPublished (isPublished)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ faqs table ready.');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS support_tickets (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT,
                userEmail VARCHAR(255),
                subject VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
                priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_status (status),
                INDEX idx_userId (userId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ support_tickets table ready.');

        // ============================================================================
        // BLOCKCHAIN TABLE
        // ============================================================================
        await pool.query(`
            CREATE TABLE IF NOT EXISTS blockchain_ledger(
                id INT AUTO_INCREMENT PRIMARY KEY,
                previous_hash VARCHAR(255) NOT NULL,
                hash VARCHAR(255) NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                data JSON,
                nonce INT DEFAULT 0
            ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
                `);
        console.log('✅ blockchain_ledger table ready.');

        // connection.release();
        console.log('✅ Database initialization complete!');
    } catch (error) {
        console.error('❌ Error initializing database:', error);
    }
};

export default initDB;
