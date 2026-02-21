import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const deleteDatabase = async () => {
    try {
        // Connect without selecting a specific database
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        console.log('Connecting to MySQL server...');

        const dbName = process.env.DB_NAME || 'smartpay_db';
        console.log(`Dropping database '${dbName}'...`);

        await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);

        console.log(`✅ Database '${dbName}' deleted successfully!`);

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error deleting database:', error);
        process.exit(1);
    }
};

deleteDatabase();
