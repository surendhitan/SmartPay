import pool from './config/db';

const checkDatabase = async () => {
    try {
        const connection = await pool.getConnection();

        console.log('\n📊 DATABASE STATUS\n');
        console.log('='.repeat(50));

        // Check Users
        const [users]: any = await connection.execute('SELECT id, fullName, email, vpa, balance FROM users');
        console.log('\n👥 USERS TABLE:');
        console.log('-'.repeat(50));
        users.forEach((user: any) => {
            console.log(`ID: ${user.id} | ${user.fullName} (${user.email})`);
            console.log(`   VPA: ${user.vpa} | Balance: ₹${user.balance}`);
        });

        // Check Admins
        const [admins]: any = await connection.execute('SELECT id, fullName, email FROM admins');
        console.log('\n👨‍💼 ADMINS TABLE:');
        console.log('-'.repeat(50));
        admins.forEach((admin: any) => {
            console.log(`ID: ${admin.id} | ${admin.fullName} (${admin.email})`);
        });

        // Check Transactions
        const [transactions]: any = await connection.execute('SELECT COUNT(*) as count FROM transactions');
        console.log('\n💳 TRANSACTIONS TABLE:');
        console.log('-'.repeat(50));
        console.log(`Total Transactions: ${transactions[0].count}`);

        console.log('\n' + '='.repeat(50));
        console.log('✅ Database check completed!\n');

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error checking database:', error);
        process.exit(1);
    }
};

checkDatabase();
