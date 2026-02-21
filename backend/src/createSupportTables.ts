import pool from './config/db';

const createSupportTables = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Database connected for support tables setup.');

        // ============================================================================
        // FAQS TABLE
        // ============================================================================
        await connection.query(`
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

        // Seed default FAQs
        const countQuery = await connection.query('SELECT COUNT(*) as count FROM faqs');
        const count = (countQuery as any)[0][0].count;

        if (count === 0) {
            const defaultFAQs = [
                { q: 'How do I reset my password?', a: 'Go to Settings > Security > Change Password.', cat: 'Account' },
                { q: 'Is SmartPay secure?', a: 'Yes, we use bank-grade encryption for all transactions.', cat: 'Security' },
                { q: 'How to add money?', a: 'Click on "Load Money" in the dashboard and choose your preferred method.', cat: 'Payments' },
                { q: 'What is the transaction limit?', a: 'The daily transaction limit is ₹1,00,000.', cat: 'Limits' }
            ];

            for (const faq of defaultFAQs) {
                await connection.query(`
                    INSERT INTO faqs (question, answer, category) VALUES (?, ?, ?)
                `, [faq.q, faq.a, faq.cat]);
            }
            console.log('✅ Default FAQs seeded.');
        }

        // ============================================================================
        // SUPPORT TICKETS TABLE
        // ============================================================================
        await connection.query(`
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

        connection.release();
        console.log('✅ Support tables initialization complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error initializing support tables:', error);
        process.exit(1);
    }
};

createSupportTables();
