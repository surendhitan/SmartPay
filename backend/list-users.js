const mysql = require('mysql2/promise');
require('dotenv').config();

async function listUsers() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        const [users] = await connection.query('SELECT fullName, email, vpa, balance FROM users ORDER BY createdAt DESC LIMIT 5');
        console.log(JSON.stringify(users, null, 2));

        connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

listUsers();
