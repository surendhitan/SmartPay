import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const createFreshDB = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        console.log('Creating fresh database...');
        const dbName = process.env.DB_NAME || 'smartpay_v2';

        // Create the database
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName}`);
        console.log(`✅ Database '${dbName}' created successfully!`);

        await connection.end();
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

createFreshDB();
