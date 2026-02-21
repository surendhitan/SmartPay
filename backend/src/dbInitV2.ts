import pool from './config/db';
import bcrypt from 'bcryptjs';

const initDatabaseV2 = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🚀 Initializing SmartPay Database V2...\n');

        // ============================================================================
        // CREATE CORE TABLES
        // ============================================================================

        // Users Table
        console.log('📋 Creating users table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullName VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                phoneNumber VARCHAR(20) UNIQUE,
                password VARCHAR(255) NOT NULL,
                vpa VARCHAR(255) UNIQUE NOT NULL COMMENT 'Virtual Payment Address (UPI ID)',
                balance DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
                profilePicture VARCHAR(500),
                tpin VARCHAR(255) NULL COMMENT 'Transaction PIN (hashed)',
                kycStatus ENUM('pending', 'submitted', 'verified', 'rejected') DEFAULT 'pending',
                isActive BOOLEAN DEFAULT TRUE,
                isEmailVerified BOOLEAN DEFAULT FALSE,
                isPhoneVerified BOOLEAN DEFAULT FALSE,
                lastLoginAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_email (email),
                INDEX idx_vpa (vpa),
                INDEX idx_phoneNumber (phoneNumber)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ Users table created');

        // Admins Table
        console.log('📋 Creating admins table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS admins (
                id INT AUTO_INCREMENT PRIMARY KEY,
                fullName VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('super_admin', 'admin', 'support', 'finance') DEFAULT 'admin',
                isActive BOOLEAN DEFAULT TRUE,
                lastLoginAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_email (email),
                INDEX idx_role (role)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ Admins table created');

        // Transactions Table
        console.log('📋 Creating transactions table...');
        await connection.query(`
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
                INDEX idx_createdAt (createdAt)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ Transactions table created');

        // Payment Methods Table
        console.log('📋 Creating payment_methods table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS payment_methods (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                type ENUM('upi', 'card', 'bank_account') NOT NULL,
                upiId VARCHAR(255),
                cardLast4 VARCHAR(4),
                cardBrand VARCHAR(50),
                cardType ENUM('debit', 'credit', 'prepaid'),
                cardHolderName VARCHAR(255),
                isDefault BOOLEAN DEFAULT FALSE,
                isActive BOOLEAN DEFAULT TRUE,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_userId (userId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ Payment methods table created');

        // User Contacts Table
        console.log('📋 Creating user_contacts table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS user_contacts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                contactUserId INT,
                contactName VARCHAR(255) NOT NULL,
                contactVpa VARCHAR(255),
                contactPhone VARCHAR(20),
                isFavorite BOOLEAN DEFAULT FALSE,
                lastTransactionAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_userId (userId)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ User contacts table created');

        // Notifications Table
        console.log('📋 Creating notifications table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                type ENUM('transaction', 'security', 'promotional', 'system') NOT NULL,
                title VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                isRead BOOLEAN DEFAULT FALSE,
                readAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                
                INDEX idx_userId (userId),
                INDEX idx_isRead (isRead)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ Notifications table created');

        // System Settings Table
        console.log('📋 Creating system_settings table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS system_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                settingKey VARCHAR(100) UNIQUE NOT NULL,
                settingValue TEXT,
                description TEXT,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_settingKey (settingKey)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('   ✅ System settings table created');

        // ============================================================================
        // SEED ADMIN DATA (BUILT-IN)
        // ============================================================================
        console.log('\n👤 Seeding Admin Data (Built-in)...');

        // Verify admins table exists
        const [tables]: any = await connection.execute(
            "SHOW TABLES LIKE 'admins'"
        );

        if (tables.length === 0) {
            console.log('   ⚠️  Admins table not found, skipping admin seeding');
        } else {
            const adminPassword = await bcrypt.hash('admin123', 10);

            const [existingAdmin]: any = await connection.execute(
                'SELECT id FROM admins WHERE email = ?',
                ['admin@smartpay.com']
            );

            if (existingAdmin.length === 0) {
                await connection.execute(
                    'INSERT INTO admins (fullName, email, password, role) VALUES (?, ?, ?, ?)',
                    ['Super Admin', 'admin@smartpay.com', adminPassword, 'super_admin']
                );
                console.log('   ✅ Super Admin created');
                console.log('   📧 Email: admin@smartpay.com');
                console.log('   🔑 Password: admin123');
            } else {
                console.log('   ℹ️  Admin already exists');
            }

            // Add more admin accounts
            const admins = [
                { name: 'Support Admin', email: 'support@smartpay.com', role: 'support' },
                { name: 'Finance Admin', email: 'finance@smartpay.com', role: 'finance' }
            ];

            for (const admin of admins) {
                const [existing]: any = await connection.execute(
                    'SELECT id FROM admins WHERE email = ?',
                    [admin.email]
                );

                if (existing.length === 0) {
                    await connection.execute(
                        'INSERT INTO admins (fullName, email, password, role) VALUES (?, ?, ?, ?)',
                        [admin.name, admin.email, adminPassword, admin.role]
                    );
                    console.log(`   ✅ ${admin.name} created: ${admin.email}`);
                }
            }
        }

        // ============================================================================
        // SEED SYSTEM SETTINGS
        // ============================================================================
        console.log('\n⚙️  Seeding System Settings...');

        const settings = [
            { key: 'app_name', value: 'SmartPay', desc: 'Application name' },
            { key: 'app_version', value: '2.0.0', desc: 'Current version' },
            { key: 'max_transaction_amount', value: '100000', desc: 'Max transaction in INR' },
            { key: 'min_transaction_amount', value: '1', desc: 'Min transaction in INR' },
            { key: 'support_email', value: 'support@smartpay.com', desc: 'Support email' },
            { key: 'support_phone', value: '+91-1800-123-4567', desc: 'Support phone' }
        ];

        for (const setting of settings) {
            await connection.execute(
                `INSERT INTO system_settings (settingKey, settingValue, description) 
                 VALUES (?, ?, ?) 
                 ON DUPLICATE KEY UPDATE settingValue = VALUES(settingValue)`,
                [setting.key, setting.value, setting.desc]
            );
        }
        console.log('   ✅ System settings configured');

        connection.release();

        console.log('\n✅ Database initialization completed!\n');
        console.log('📝 Note: User accounts will be created through registration form');
        console.log('🔐 Admin Login: admin@smartpay.com / admin123\n');

    } catch (error) {
        console.error('❌ Error initializing database:', error);
        throw error;
    }
};

// Run if executed directly
if (require.main === module) {
    initDatabaseV2()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

export default initDatabaseV2;
