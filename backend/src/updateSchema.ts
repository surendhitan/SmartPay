import pool from './config/db';

const updateSchema = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 Updating database schema...\n');

        // Add missing columns to users table
        try {
            await connection.query(`
                ALTER TABLE users 
                ADD COLUMN IF NOT EXISTS kycStatus ENUM('pending', 'submitted', 'verified', 'rejected') DEFAULT 'pending' AFTER profilePicture
            `);
            console.log('✅ Added kycStatus column');
        } catch (e: any) {
            if (e.message.includes('Duplicate column')) {
                console.log('ℹ️  kycStatus column already exists');
            } else {
                throw e;
            }
        }

        try {
            await connection.query(`
                ALTER TABLE users 
                ADD COLUMN IF NOT EXISTS isEmailVerified BOOLEAN DEFAULT FALSE AFTER isActive
            `);
            console.log('✅ Added isEmailVerified column');
        } catch (e: any) {
            if (e.message.includes('Duplicate column')) {
                console.log('ℹ️  isEmailVerified column already exists');
            } else {
                throw e;
            }
        }

        try {
            await connection.query(`
                ALTER TABLE users 
                ADD COLUMN IF NOT EXISTS isPhoneVerified BOOLEAN DEFAULT FALSE AFTER isEmailVerified
            `);
            console.log('✅ Added isPhoneVerified column');
        } catch (e: any) {
            if (e.message.includes('Duplicate column')) {
                console.log('ℹ️  isPhoneVerified column already exists');
            } else {
                throw e;
            }
        }

        connection.release();
        console.log('\n✅ Schema update completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating schema:', error);
        process.exit(1);
    }
};

updateSchema();
