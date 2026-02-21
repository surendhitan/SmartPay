import pool from './config/db';
import bcrypt from 'bcryptjs';

const testLogin = async () => {
    try {
        const connection = await pool.getConnection();

        console.log('\n🔐 TESTING LOGIN FUNCTIONALITY\n');
        console.log('='.repeat(60));

        // Test User Login
        console.log('\n1️⃣  Testing USER Login...');
        console.log('-'.repeat(60));
        const [userRows]: any = await connection.execute(
            'SELECT * FROM users WHERE email = ?',
            ['user@smartpay.com']
        );

        if (userRows.length > 0) {
            const user = userRows[0];
            const passwordMatch = await bcrypt.compare('user123', user.password);
            console.log(`   Email: ${user.email}`);
            console.log(`   Password Check: ${passwordMatch ? '✅ PASS' : '❌ FAIL'}`);
            console.log(`   VPA: ${user.vpa}`);
            console.log(`   Balance: ₹${user.balance}`);
        } else {
            console.log('   ❌ User not found!');
        }

        // Test Admin Login
        console.log('\n2️⃣  Testing ADMIN Login...');
        console.log('-'.repeat(60));
        const [adminRows]: any = await connection.execute(
            'SELECT * FROM admins WHERE email = ?',
            ['admin@smartpay.com']
        );

        if (adminRows.length > 0) {
            const admin = adminRows[0];
            const passwordMatch = await bcrypt.compare('admin123', admin.password);
            console.log(`   Email: ${admin.email}`);
            console.log(`   Password Check: ${passwordMatch ? '✅ PASS' : '❌ FAIL'}`);
            console.log(`   Full Name: ${admin.fullName}`);
        } else {
            console.log('   ❌ Admin not found!');
        }

        console.log('\n' + '='.repeat(60));
        console.log('✅ Login tests completed!\n');

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error testing login:', error);
        process.exit(1);
    }
};

testLogin();
