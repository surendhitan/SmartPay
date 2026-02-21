
import pool from '../config/db';

const createLoansTable = async () => {
    try {
        console.log('Creating loans table...');

        await pool.query(`
            CREATE TABLE IF NOT EXISTS loans (
                id INT AUTO_INCREMENT PRIMARY KEY,
                userId INT NOT NULL,
                loanType ENUM('personal', 'car', 'gold', 'home', 'education') NOT NULL,
                amount DECIMAL(15, 2) NOT NULL,
                interestRate DECIMAL(5, 2) NOT NULL,
                tenureMonths INT NOT NULL,
                status ENUM('pending', 'approved', 'rejected', 'active', 'closed') DEFAULT 'pending',
                reason TEXT,
                applyDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                approvedDate TIMESTAMP NULL,
                createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                
                INDEX idx_userId (userId),
                INDEX idx_status (status),
                FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        console.log('✅ Loans table created successfully.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating loans table:', error);
        process.exit(1);
    }
};

createLoansTable();
