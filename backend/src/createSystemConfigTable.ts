import pool from './config/db';

const createSystemConfigTable = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 Creating system_config table...\n');

        await connection.query(`
            CREATE TABLE IF NOT EXISTS system_config (
                id INT AUTO_INCREMENT PRIMARY KEY,
                configKey VARCHAR(100) UNIQUE NOT NULL,
                configValue TEXT,
                dataType ENUM('string', 'number', 'boolean') DEFAULT 'string',
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_config_key (configKey)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        console.log('✅ system_config table created');

        // Insert default configuration
        const defaultConfig = [
            ['appName', 'SmartPay', 'string'],
            ['appVersion', '1.0.0', 'string'],
            ['maintenanceMode', 'false', 'boolean'],
            ['minTransactionAmount', '10', 'number'],
            ['maxTransactionAmount', '100000', 'number'],
            ['transactionFeePercent', '1.5', 'number'],
            ['dailyTransactionLimit', '500000', 'number'],
            ['allowUserRegistration', 'true', 'boolean'],
            ['emailVerificationRequired', 'false', 'boolean'],
            ['minPasswordLength', '6', 'number'],
            ['emailNotifications', 'true', 'boolean'],
            ['smsNotifications', 'false', 'boolean'],
            ['pushNotifications', 'true', 'boolean'],
            ['sessionTimeout', '30', 'number'],
            ['maxLoginAttempts', '5', 'number'],
            ['autoBackup', 'true', 'boolean']
        ];

        for (const [key, value, type] of defaultConfig) {
            await connection.query(
                'INSERT IGNORE INTO system_config (configKey, configValue, dataType) VALUES (?, ?, ?)',
                [key, value, type]
            );
        }

        console.log('✅ Default configuration inserted');

        connection.release();
        console.log('\n✅ Migration completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating table:', error);
        process.exit(1);
    }
};

createSystemConfigTable();
