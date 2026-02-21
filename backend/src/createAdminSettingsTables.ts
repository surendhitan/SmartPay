import pool from './config/db';

const createAdminSettingsTables = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 Creating admin settings tables...\n');

        // ============================================================================
        // ADMIN SECURITY SETTINGS TABLE
        // ============================================================================
        await connection.query(`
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
        await connection.query(`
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
        await connection.query(`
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

        connection.release();
        console.log('\n✅ Admin settings tables creation completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating tables:', error);
        process.exit(1);
    }
};

createAdminSettingsTables();
