import pool from './config/db';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Starting database seeding...');

        // Seed Admin Data
        const adminPassword = await bcrypt.hash('admin123', 10);

        // Check if admin already exists
        const [existingAdmin]: any = await connection.execute(
            'SELECT id FROM admins WHERE email = ?',
            ['admin@smartpay.com']
        );

        if (existingAdmin.length === 0) {
            await connection.execute(
                'INSERT INTO admins (fullName, email, password) VALUES (?, ?, ?)',
                ['Admin User', 'admin@smartpay.com', adminPassword]
            );
            console.log('✅ Admin user created: admin@smartpay.com / admin123');
        } else {
            console.log('ℹ️  Admin user already exists');
        }

        // Seed User Data
        const userPassword = await bcrypt.hash('user123', 10);

        // Check if test user already exists
        const [existingUser]: any = await connection.execute(
            'SELECT id FROM users WHERE email = ?',
            ['user@smartpay.com']
        );

        if (existingUser.length === 0) {
            await connection.execute(
                'INSERT INTO users (fullName, email, password, vpa, balance) VALUES (?, ?, ?, ?, ?)',
                ['Test User', 'user@smartpay.com', userPassword, 'user@paytm', 5000.00]
            );
            console.log('✅ Test user created: user@smartpay.com / user123');
        } else {
            console.log('ℹ️  Test user already exists');
        }

        // Create additional test users
        const users = [
            { name: 'John Doe', email: 'john@example.com', vpa: 'john@paytm', balance: 2500.00 },
            { name: 'Jane Smith', email: 'jane@example.com', vpa: 'jane@paytm', balance: 3500.00 },
            { name: 'Bob Wilson', email: 'bob@example.com', vpa: 'bob@paytm', balance: 1500.00 }
        ];

        for (const user of users) {
            const [existing]: any = await connection.execute(
                'SELECT id FROM users WHERE email = ?',
                [user.email]
            );

            if (existing.length === 0) {
                await connection.execute(
                    'INSERT INTO users (fullName, email, password, vpa, balance) VALUES (?, ?, ?, ?, ?)',
                    [user.name, user.email, userPassword, user.vpa, user.balance]
                );
                console.log(`✅ User created: ${user.email}`);
            }
        }

        // Seed sample transactions for the test user (userId = 1)
        const [userIdResult]: any = await connection.execute(
            'SELECT id FROM users WHERE email = ?',
            ['user@smartpay.com']
        );

        if (userIdResult.length > 0) {
            const userId = userIdResult[0].id;

            // Check if transactions already exist for this user
            const [existingTx]: any = await connection.execute(
                'SELECT COUNT(*) as count FROM transactions WHERE senderId = ?',
                [userId]
            );

            if (existingTx[0].count === 0) {
                const sampleTransactions = [
                    { title: 'Salary Received', amount: 50000, type: 'income', recipientId: 'company@paytm' },
                    { title: 'Grocery Shopping', amount: 2500, type: 'expense', recipientId: 'store@paytm' },
                    { title: 'Electricity Bill', amount: 1500, type: 'expense', recipientId: 'electricity@paytm' },
                    { title: 'Freelance Payment', amount: 15000, type: 'income', recipientId: 'client@paytm' },
                    { title: 'Mobile Recharge', amount: 599, type: 'expense', recipientId: 'airtel@paytm' },
                    { title: 'Restaurant', amount: 850, type: 'expense', recipientId: 'restaurant@paytm' },
                    { title: 'Refund', amount: 1200, type: 'income', recipientId: 'amazon@paytm' }
                ];

                for (const tx of sampleTransactions) {
                    const transactionId = 'TXN' + Math.floor(Math.random() * 1000000000).toString();
                    await connection.execute(
                        'INSERT INTO transactions (transactionId, senderId, recipientId, amount, type, title) VALUES (?, ?, ?, ?, ?, ?)',
                        [transactionId, userId, tx.recipientId, tx.amount, tx.type, tx.title]
                    );
                }
                console.log('✅ Sample transactions created for test user');
            } else {
                console.log('ℹ️  Transactions already exist for test user');
            }
        }

        connection.release();
        console.log('✅ Database seeding completed!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
