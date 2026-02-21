import pool from './config/db';

const createSecuritySettingsTable = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 Creating admin_security_settings table...\n');

        await connection.query(`
            CREATE TABLE IF NOT EXISTS admin_security_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                adminId INT NOT NULL,
                twoFactorEnabled BOOLEAN DEFAULT FALSE,
                loginNotifications BOOLEAN DEFAULT TRUE,
                sessionTimeout BOOLEAN DEFAULT TRUE,
                ipWhitelist BOOLEAN DEFAULT FALSE,
                activityLogging BOOLEAN DEFAULT TRUE,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                UNIQUE KEY unique_admin (adminId),
                FOREIGN KEY (adminId) REFERENCES admins(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        console.log('✅ admin_security_settings table created');

        connection.release();
        console.log('\n✅ Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating table:', error);
        process.exit(1);
    }
};

createSecuritySettingsTable();
