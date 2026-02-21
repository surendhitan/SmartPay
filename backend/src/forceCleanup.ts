import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const forceCleanup = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        console.log('Force cleaning database...');
        const dbName = process.env.DB_NAME || 'smartpay_db';

        // Select the database
        await connection.query(`USE ${dbName}`);

        // Drop all tables first
        console.log('Dropping all tables...');
        await connection.query('SET FOREIGN_KEY_CHECKS = 0');
        await connection.query('DROP TABLE IF EXISTS notifications');
        await connection.query('DROP TABLE IF EXISTS user_contacts');
        await connection.query('DROP TABLE IF EXISTS payment_methods');
        await connection.query('DROP TABLE IF EXISTS transactions');
        await connection.query('DROP TABLE IF EXISTS system_settings');
        await connection.query('DROP TABLE IF EXISTS admins');
        await connection.query('DROP TABLE IF EXISTS users');
        await connection.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✅ All tables dropped');

        await connection.end();
        console.log('✅ Database is now clean and ready!');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

forceCleanup();
