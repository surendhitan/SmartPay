const mysql = require('mysql2/promise');
require('dotenv').config();

async function testDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✅ Connected to database\n');

        // Check users table
        const [users] = await connection.execute('SELECT id, fullName, email, vpa, balance, isActive FROM users');
        console.log('📊 USERS TABLE:');
        console.log('Total users:', users.length);
        if (users.length > 0) {
            console.table(users);
        } else {
            console.log('⚠️  No users found in database!\n');
        }

        // Check admins table
        const [admins] = await connection.execute('SELECT id, fullName, email, role, isActive FROM admins');
        console.log('\n📊 ADMINS TABLE:');
        console.log('Total admins:', admins.length);
        if (admins.length > 0) {
            console.table(admins);
        } else {
            console.log('⚠️  No admins found in database!\n');
        }

        await connection.end();
    } catch (error) {
        console.error('❌ Database Error:', error.message);
    }
}

testDatabase();
