import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const cleanupTablespace = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        console.log('Cleaning up tablespace...');
        const dbName = process.env.DB_NAME || 'smartpay_db';

        // Drop the database completely
        await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);
        console.log(`✅ Dropped database '${dbName}'`);

        // Recreate the database
        await connection.query(`CREATE DATABASE ${dbName}`);
        console.log(`✅ Created fresh database '${dbName}'`);

        await connection.end();
        console.log('✅ Cleanup complete! Database is ready for tables.');
        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

cleanupTablespace();
