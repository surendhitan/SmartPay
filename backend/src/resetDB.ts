import pool from './config/db';

const resetDatabase = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Resetting database...');

        // Drop existing tables
        await connection.query('DROP TABLE IF EXISTS transactions');
        console.log('✅ Dropped transactions table');

        await connection.query('DROP TABLE IF EXISTS users');
        console.log('✅ Dropped users table');

        await connection.query('DROP TABLE IF EXISTS admins');
        console.log('✅ Dropped admins table');

        connection.release();
        console.log('✅ Database reset completed!');
        console.log('ℹ️  Now run: npm run dev (to recreate tables)');
        console.log('ℹ️  Then run: npx ts-node src/seed.ts (to add test data)');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting database:', error);
        process.exit(1);
    }
};

resetDatabase();
