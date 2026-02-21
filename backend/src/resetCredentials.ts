import pool from './config/db';
import bcrypt from 'bcryptjs';

const resetCredentials = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 resetting credentials...');

        // 1. Reset Admin Password
        const adminEmail = 'admin@smartpay.com';
        const adminPass = 'admin123';
        const hashedAdminPass = await bcrypt.hash(adminPass, 10);

        const [adminResult]: any = await connection.execute(
            'UPDATE admins SET password = ? WHERE email = ?',
            [hashedAdminPass, adminEmail]
        );

        if (adminResult.affectedRows > 0) {
            console.log(`✅ Admin password reset to: ${adminPass}`);
        } else {
            // Admin doesn't exist, create it
            console.log('⚠️ Admin not found, creating...');
            await connection.execute(
                'INSERT INTO admins (fullName, email, password, role) VALUES (?, ?, ?, ?)',
                ['Super Admin', adminEmail, hashedAdminPass, 'super_admin']
            );
            console.log(`✅ Admin created with password: ${adminPass}`);
        }

        // 2. Reset Support Admin Password
        const supportEmail = 'support@smartpay.com';
        const supportPass = 'support123';
        const hashedSupportPass = await bcrypt.hash(supportPass, 10);

        const [supportResult]: any = await connection.execute(
            'UPDATE admins SET password = ? WHERE email = ?',
            [hashedSupportPass, supportEmail]
        );

        if (supportResult.affectedRows > 0) {
            console.log(`✅ Support Admin password reset to: ${supportPass}`);
        } else {
            // Support doesn't exist, create it
            console.log('⚠️ Support Admin not found, creating...');
            await connection.execute(
                'INSERT INTO admins (fullName, email, password, role) VALUES (?, ?, ?, ?)',
                ['Support Team', supportEmail, hashedSupportPass, 'support']
            );
            console.log(`✅ Support Admin created with password: ${supportPass}`);
        }

        // 3. Reset User Password
        const userEmail = 'user@smartpay.com';
        const userPass = 'user123';
        const hashedUserPass = await bcrypt.hash(userPass, 10);

        const [userResult]: any = await connection.execute(
            'UPDATE users SET password = ? WHERE email = ?',
            [hashedUserPass, userEmail]
        );

        if (userResult.affectedRows > 0) {
            console.log(`✅ User password reset to: ${userPass}`);
        } else {
            // User doesn't exist, create it
            console.log('⚠️ User not found, creating...');
            await connection.execute(
                'INSERT INTO users (fullName, email, password, vpa, balance) VALUES (?, ?, ?, ?, ?)',
                ['Test User', userEmail, hashedUserPass, 'user@paytm', 5000.00]
            );
            console.log(`✅ User created with password: ${userPass}`);
        }

        console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('🎉 CREDENTIALS RECTIFIED SUCCESSFULLY');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`👤 Admin:   ${adminEmail}  |  ${adminPass}`);
        console.log(`👤 Support: ${supportEmail}  |  ${supportPass}`);
        console.log(`👤 User:    ${userEmail}   |  ${userPass}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        connection.release();
        process.exit(0);
    } catch (error) {
        console.error('❌ Error resetting credentials:', error);
        process.exit(1);
    }
};

resetCredentials();
