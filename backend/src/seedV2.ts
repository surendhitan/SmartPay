import pool from './config/db';
import bcrypt from 'bcryptjs';

const seedDatabaseV2 = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🚀 Starting SmartPay V2 database seeding...\n');

        // ============================================================================
        // SEED ADMINS
        // ============================================================================
        console.log('👤 Seeding Admins...');
        const adminPassword = await bcrypt.hash('admin123', 10);

        const [existingAdmin]: any = await connection.execute(
            'SELECT id FROM admins WHERE email = ?',
            ['admin@smartpay.com']
        );

        if (existingAdmin.length === 0) {
            await connection.execute(
                `INSERT INTO admins (fullName, email, password, role, permissions) 
                 VALUES (?, ?, ?, ?, ?)`,
                ['Super Admin', 'admin@smartpay.com', adminPassword, 'super_admin',
                    JSON.stringify(['all'])]
            );
            console.log('   ✅ Super Admin created: admin@smartpay.com / admin123');
        } else {
            console.log('   ℹ️  Admin already exists');
        }

        // ============================================================================
        // SEED USERS
        // ============================================================================
        console.log('\n👥 Seeding Users...');
        const userPassword = await bcrypt.hash('user123', 10);

        const users = [
            {
                name: 'Test User',
                email: 'user@smartpay.com',
                phone: '+919876543210',
                vpa: 'user@paytm',
                balance: 10000.00,
                kycStatus: 'verified'
            },
            {
                name: 'John Doe',
                email: 'john@example.com',
                phone: '+919876543211',
                vpa: 'john@paytm',
                balance: 5000.00,
                kycStatus: 'verified'
            },
            {
                name: 'Jane Smith',
                email: 'jane@example.com',
                phone: '+919876543212',
                vpa: 'jane@paytm',
                balance: 7500.00,
                kycStatus: 'pending'
            },
            {
                name: 'Bob Wilson',
                email: 'bob@example.com',
                phone: '+919876543213',
                vpa: 'bob@paytm',
                balance: 3000.00,
                kycStatus: 'verified'
            }
        ];

        for (const user of users) {
            const [existing]: any = await connection.execute(
                'SELECT id FROM users WHERE email = ?',
                [user.email]
            );

            if (existing.length === 0) {
                await connection.execute(
                    `INSERT INTO users (fullName, email, phoneNumber, password, vpa, balance, kycStatus, isEmailVerified, isPhoneVerified) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [user.name, user.email, user.phone, userPassword, user.vpa, user.balance, user.kycStatus, true, true]
                );
                console.log(`   ✅ User created: ${user.email}`);
            }
        }

        // ============================================================================
        // SEED TRANSACTIONS
        // ============================================================================
        console.log('\n💳 Seeding Transactions...');
        const [userResult]: any = await connection.execute(
            'SELECT id FROM users WHERE email = ?',
            ['user@smartpay.com']
        );

        if (userResult.length > 0) {
            const userId = userResult[0].id;

            const transactions = [
                {
                    title: 'Salary Received',
                    amount: 50000,
                    type: 'p2p',
                    category: 'income',
                    method: 'UPI',
                    status: 'completed'
                },
                {
                    title: 'Grocery Shopping',
                    amount: 2500,
                    type: 'merchant',
                    category: 'expense',
                    method: 'QR Code',
                    status: 'completed'
                },
                {
                    title: 'Mobile Recharge',
                    amount: 599,
                    type: 'bill_payment',
                    category: 'expense',
                    method: 'UPI - PhonePe',
                    status: 'completed'
                },
                {
                    title: 'Load Money',
                    amount: 5000,
                    type: 'load_money',
                    category: 'income',
                    method: 'Card - Debit',
                    status: 'completed'
                }
            ];

            for (const tx of transactions) {
                const txId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
                await connection.execute(
                    `INSERT INTO transactions (transactionId, senderId, amount, totalAmount, type, category, status, paymentMethod, title) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [txId, userId, tx.amount, tx.amount, tx.type, tx.category, tx.status, tx.method, tx.title]
                );
            }
            console.log('   ✅ Sample transactions created');
        }

        connection.release();
        console.log('\n✅ Database seeding completed successfully!\n');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabaseV2();
