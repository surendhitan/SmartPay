import pool from './config/db';

async function checkUser() {
    try {
        const [rows] = await pool.execute('SELECT id, fullName, email, profilePicture FROM users WHERE id = 1');
        console.log('User 1 Data:');
        console.table(rows);
        process.exit(0);
    } catch (error) {
        console.error('Error fetching user:', error);
        process.exit(1);
    }
}

checkUser();
