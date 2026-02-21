import pool from './config/db';

const checkUsers = async () => {
    try {
        const [users]: any = await pool.query('SELECT id, fullName, email, phoneNumber, otpCode FROM users');
        console.log('Registered Users:');
        console.log('Registered Users:', JSON.stringify(users, null, 2));
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

checkUsers();
