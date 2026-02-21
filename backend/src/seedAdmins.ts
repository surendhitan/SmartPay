import pool from './config/db';
import bcrypt from 'bcryptjs';

const seedAdmins = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Starting admin seeding...');

        // Pre-defined admin accounts with built-in credentials
        const adminAccounts = [
            {
                fullName: 'Super Admin',
                email: 'admin@smartpay.com',
                password: 'admin123',
                role: 'super_admin'
            },
            {
                fullName: 'Support Admin',
                email: 'support@smartpay.com',
                password: 'support123',
                role: 'support'
            }
        ];

        for (const admin of adminAccounts) {
            // Check if admin already exists
            const [existing]: any = await connection.execute(
                'SELECT id FROM admins WHERE email = ?',
                [admin.email]
            );

            if (existing.length === 0) {
                // Hash the password
                const hashedPassword = await bcrypt.hash(admin.password, 10);

                // Insert admin
                await connection.execute(
                    'INSERT INTO admins (fullName, email, password, role) VALUES (?, ?, ?, ?)',
                    [admin.fullName, admin.email, hashedPassword, admin.role]
                );
                console.log(`✅ Admin created: ${admin.email} / ${admin.password}`);
            } else {
                console.log(`ℹ️  Admin already exists: ${admin.email}`);
            }
        }

        connection.release();
        console.log('\n✅ Admin seeding completed!');
        console.log('\n📋 Admin Login Credentials:');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Email: admin@smartpay.com');
        console.log('Password: admin123');
        console.log('Role: Super Admin');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Email: support@smartpay.com');
        console.log('Password: support123');
        console.log('Role: Support');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding admins:', error);
        process.exit(1);
    }
};

seedAdmins();
