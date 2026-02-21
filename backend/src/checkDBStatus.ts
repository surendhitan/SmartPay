import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const checkStatus = async () => {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME // Try connecting to it
        });

        console.log(`Connected to '${process.env.DB_NAME}'. fetching tables...`);
        const [rows] = await connection.query('SHOW TABLES');
        console.log('Tables:', rows);

        await connection.end();
    } catch (error) {
        console.log('Could not connect to database (it might be deleted or partially deleted):', (error as any).message);
    }
};

checkStatus();
