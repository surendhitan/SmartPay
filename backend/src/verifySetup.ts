import pool from './config/db';

const verifySetup = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Connected to database\n');

        // Check admins
        console.log('📋 ADMINS TABLE:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        const [admins]: any = await connection.query('SELECT id, fullName, email, role, createdAt FROM admins');
        console.table(admins);

        // Check users
        console.log('\n👥 USERS TABLE:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        const [users]: any = await connection.query('SELECT id, fullName, email, vpa, balance, createdAt FROM users');
        if (users.length > 0) {
            console.table(users);
        } else {
            console.log('No users yet. Users will be created through registration.\n');
        }

        // Summary
        console.log('\n📊 SUMMARY:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`Total Admins: ${admins.length}`);
        console.log(`Total Users: ${users.length}`);
        console.log('\n✅ Database setup verified successfully!');

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

verifySetup();
