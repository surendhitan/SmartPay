const mysql = require('mysql2/promise');
require('dotenv').config();

async function listAdmins() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const [admins] = await connection.query('SELECT fullName, email, role, isActive FROM admins');

        console.log(JSON.stringify(admins, null, 2));

        connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

listAdmins();
