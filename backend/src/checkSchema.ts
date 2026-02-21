import pool from './config/db';

async function checkSchema() {
    try {
        const [rows] = await pool.execute('DESCRIBE users');
        console.log('Users Table Schema:');
        console.table(rows);
        process.exit(0);
    } catch (error) {
        console.error('Error describing table:', error);
        process.exit(1);
    }
}

checkSchema();
