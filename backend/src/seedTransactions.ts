import pool from './config/db';

const seedTransactions = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🌱 Seeding sample transactions...\n');

        // Get the test user ID
        const [users]: any = await connection.execute(
            'SELECT id FROM users WHERE email = ? LIMIT 1',
            ['test@test.com']
        );

        if (users.length === 0) {
            console.log('⚠️  No test user found. Please register a user first.');
            connection.release();
            process.exit(1);
        }

        const userId = users[0].id;
        console.log(`✅ Found test user with ID: ${userId}`);

        // Sample transactions
        const transactions = [
            {
                transactionId: `TXN${Date.now()}001`,
                senderId: userId,
                recipientVpa: 'merchant@paytm',
                amount: 1200,
                fee: 0,
                totalAmount: 1200,
                type: 'merchant',
                category: 'expense',
                status: 'completed',
                paymentMethod: 'upi',
                title: 'Grocery Shopping',
                description: 'Monthly groceries from supermarket'
            },
            {
                transactionId: `TXN${Date.now()}002`,
                senderId: userId,
                recipientVpa: 'company@paytm',
                amount: 50000,
                fee: 0,
                totalAmount: 50000,
                type: 'p2p',
                category: 'income',
                status: 'completed',
                paymentMethod: 'upi',
                title: 'Salary Credit',
                description: 'Monthly salary payment'
            },
            {
                transactionId: `TXN${Date.now()}003`,
                senderId: userId,
                recipientVpa: 'friend@paytm',
                amount: 500,
                fee: 0,
                totalAmount: 500,
                type: 'p2p',
                category: 'expense',
                status: 'completed',
                paymentMethod: 'upi',
                title: 'Payment to Friend',
                description: 'Dinner split payment'
            },
            {
                transactionId: `TXN${Date.now()}004`,
                senderId: userId,
                recipientVpa: 'electricity@paytm',
                amount: 2500,
                fee: 0,
                totalAmount: 2500,
                type: 'bill_payment',
                category: 'expense',
                status: 'completed',
                paymentMethod: 'upi',
                title: 'Electricity Bill',
                description: 'Monthly electricity bill payment'
            },
            {
                transactionId: `TXN${Date.now()}005`,
                senderId: userId,
                recipientVpa: 'freelance@paytm',
                amount: 15000,
                fee: 0,
                totalAmount: 15000,
                type: 'p2p',
                category: 'income',
                status: 'completed',
                paymentMethod: 'upi',
                title: 'Freelance Payment',
                description: 'Project completion payment'
            }
        ];

        let insertedCount = 0;

        for (const tx of transactions) {
            try {
                await connection.execute(`
                    INSERT INTO transactions (
                        transactionId, senderId, recipientVpa, amount, fee, totalAmount,
                        type, category, status, paymentMethod, title, description, completedAt
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
                `, [
                    tx.transactionId,
                    tx.senderId,
                    tx.recipientVpa,
                    tx.amount,
                    tx.fee,
                    tx.totalAmount,
                    tx.type,
                    tx.category,
                    tx.status,
                    tx.paymentMethod,
                    tx.title,
                    tx.description
                ]);

                console.log(`✅ Created transaction: ${tx.title} - ₹${tx.amount.toLocaleString('en-IN')}`);
                insertedCount++;
            } catch (err: any) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`ℹ️  Transaction already exists: ${tx.title}`);
                } else {
                    throw err;
                }
            }
        }

        connection.release();
        console.log(`\n✅ Transaction seeding completed! Inserted ${insertedCount} new transactions.`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Error seeding transactions:', error);
        process.exit(1);
    }
};

seedTransactions();
