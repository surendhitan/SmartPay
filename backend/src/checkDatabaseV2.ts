import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const checkDatabase = async () => {
    try {
        console.log('🔍 Checking SmartPay Database...\n');

        // Connect to MySQL
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        console.log('✅ MySQL connection established\n');

        // Check if database exists
        const [databases]: any = await connection.query(
            "SHOW DATABASES LIKE 'smartpay_db'"
        );

        if (databases.length === 0) {
            console.log('❌ Database "smartpay_db" does NOT exist');
            console.log('\n📝 Creating database...');
            await connection.query('CREATE DATABASE smartpay_db');
            console.log('✅ Database "smartpay_db" created!\n');
        } else {
            console.log('✅ Database "smartpay_db" exists\n');
        }

        // Switch to smartpay_db
        await connection.query('USE smartpay_db');

        // Check tables
        const [tables]: any = await connection.query('SHOW TABLES');

        console.log('📊 Tables in smartpay_db:');
        console.log('═══════════════════════════════════════\n');

        if (tables.length === 0) {
            console.log('❌ NO TABLES FOUND!\n');
            console.log('⚠️  You need to run the SQL initialization script!\n');
            console.log('📝 Steps to fix:');
            console.log('   1. Open phpMyAdmin or MySQL Workbench');
            console.log('   2. Copy content from: backend/init_database.sql');
            console.log('   3. Paste and execute the SQL');
            console.log('   4. Run: npm run db:seed-admins\n');
        } else {
            tables.forEach((table: any, index: number) => {
                const tableName = Object.values(table)[0];
                console.log(`   ${index + 1}. ${tableName}`);
            });
            console.log('\n✅ Total tables:', tables.length);

            // Check users table
            try {
                const [users]: any = await connection.query('SELECT COUNT(*) as count FROM users');
                console.log(`\n👥 Users: ${users[0].count} records`);
            } catch (e) {
                console.log('\n❌ Users table has issues');
            }

            // Check admins table
            try {
                const [admins]: any = await connection.query('SELECT COUNT(*) as count FROM admins');
                console.log(`👤 Admins: ${admins[0].count} records`);

                if (admins[0].count === 0) {
                    console.log('\n⚠️  No admin accounts found!');
                    console.log('📝 Run: npm run db:seed-admins\n');
                } else {
                    const [adminList]: any = await connection.query('SELECT id, fullName, email, role FROM admins');
                    console.log('\n📋 Admin Accounts:');
                    adminList.forEach((admin: any) => {
                        console.log(`   - ${admin.fullName} (${admin.email}) - ${admin.role}`);
                    });
                }
            } catch (e) {
                console.log('\n❌ Admins table has issues');
            }

            // Check transactions
            try {
                const [transactions]: any = await connection.query('SELECT COUNT(*) as count FROM transactions');
                console.log(`\n💳 Transactions: ${transactions[0].count} records`);
            } catch (e) {
                console.log('\n❌ Transactions table has issues');
            }
        }

        await connection.end();
        console.log('\n═══════════════════════════════════════\n');

    } catch (error: any) {
        console.error('❌ Error:', error.message);
        console.log('\n💡 Make sure MySQL is running!');
    }
};

checkDatabase();
