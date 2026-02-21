import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const forceDelete = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        console.log('Connecting...');
        const dbName = process.env.DB_NAME || 'smartpay_db';

        try {
            // Try to flush tables if possible (requires RELOAD priv)
            await connection.query('FLUSH TABLES');
            console.log('Tables flushed.');
        } catch (e) {
            console.log('Could not flush tables (might need permissions), continuing...');
        }

        console.log(`Attempting to drop '${dbName}'...`);
        await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);
        console.log('✅ Database dropped successfully.');

        await connection.end();
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        if (error.code === 'ER_DB_DROP_RMDIR') {
            console.log('⚠️  The database files were removed but the directory remains. This is common on Windows.');
            console.log('   The database is effectively deleted (tables are gone).');
        }
    }
};

forceDelete();
