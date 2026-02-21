import pool from '../config/db';

/**
 * Database Migration: Support Tickets and FAQs
 * Creates tables for the help center system
 */

async function createSupportTables() {
    const connection = await pool.getConnection();

    try {
        console.log('🔧 Creating support system tables...');

        // Create FAQs table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS faqs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                category VARCHAR(100) NOT NULL,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                isPublished BOOLEAN DEFAULT true,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_category (category),
                INDEX idx_published (isPublished)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ FAQs table created');

        // Create Support Tickets table
        await connection.execute(`
            CREATE TABLE IF NOT EXISTS support_tickets (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                subject VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                transactionId VARCHAR(100) NULL,
                issueType ENUM('general', 'transaction', 'payment', 'account', 'technical', 'refund', 'security', 'suggestion', 'other') DEFAULT 'general',
                priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
                status ENUM('open', 'in_progress', 'resolved', 'closed') DEFAULT 'open',
                adminResponse TEXT NULL,
                resolvedAt TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
                INDEX idx_user (userId),
                INDEX idx_status (status),
                INDEX idx_priority (priority),
                INDEX idx_issue_type (issueType),
                INDEX idx_created (createdAt)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);
        console.log('✅ Support Tickets table created');

        // Insert sample FAQs
        await connection.execute(`
            INSERT INTO faqs (category, question, answer, isPublished) VALUES
            ('Account', 'How do I reset my password?', 'You can reset your password by clicking on "Forgot Password" on the login screen. Enter your email address and follow the instructions sent to your email.', true),
            ('Account', 'How do I update my profile information?', 'Go to Settings > Profile and tap on the field you want to update. Make your changes and tap Save.', true),
            ('Payments', 'How do I send money to someone?', 'Tap on "Send Money" from the home screen, enter the recipient''s UPI ID or select from contacts, enter the amount, and confirm with your TPIN.', true),
            ('Payments', 'What payment methods are supported?', 'We support UPI payments, QR code scanning, and direct bank transfers. You can also add money to your wallet using various payment methods.', true),
            ('Wallet', 'How do I add money to my wallet?', 'Go to your wallet, tap "Add Money", enter the amount, and choose your preferred payment method (UPI, Card, Net Banking).', true),
            ('Wallet', 'Is there a limit on wallet balance?', 'Yes, the maximum wallet balance is ₹1,00,000 for KYC-verified users and ₹10,000 for non-KYC users.', true),
            ('Transactions', 'How long does a transaction take?', 'Most transactions are instant. In rare cases, it may take up to 24 hours. You can track your transaction status in the Transaction History.', true),
            ('Transactions', 'Can I cancel a transaction?', 'Once a transaction is completed, it cannot be cancelled. However, you can request a refund by contacting support with your transaction ID.', true),
            ('Security', 'Is my money safe?', 'Yes! We use bank-grade encryption and security measures. All transactions are recorded on blockchain for transparency and security.', true),
            ('Security', 'What is TPIN?', 'TPIN (Transaction PIN) is a 4-digit security code required to authorize transactions. It adds an extra layer of security to your account.', true),
            ('KYC', 'Why do I need to complete KYC?', 'KYC (Know Your Customer) verification is required by regulations to increase your transaction limits and unlock premium features.', true),
            ('KYC', 'What documents are needed for KYC?', 'You need a valid government-issued ID (Aadhaar, PAN, Passport) and a recent photograph. The process is completely digital and takes just a few minutes.', true)
            ON DUPLICATE KEY UPDATE question = VALUES(question)
        `);
        console.log('✅ Sample FAQs inserted');

        console.log('🎉 Support system tables created successfully!');
    } catch (error) {
        console.error('❌ Error creating support tables:', error);
        throw error;
    } finally {
        connection.release();
    }
}

// Run if executed directly
if (require.main === module) {
    createSupportTables()
        .then(() => {
            console.log('✅ Migration completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Migration failed:', error);
            process.exit(1);
        });
}

export default createSupportTables;
