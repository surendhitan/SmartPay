import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import initDatabaseV2 from './dbInitV2';

dotenv.config();

const createDatabase = async () => {
    try {
        console.log('🔧 Checking database connection...\n');

        // Connect without specifying database
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });

        console.log('✅ MySQL connection established');

        // Create database if it doesn't exist
        const dbName = process.env.DB_NAME || 'smartpay_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`✅ Database '${dbName}' ready\n`);

        await connection.end();

        // Now run the table initialization
        await initDatabaseV2();

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

createDatabase();
