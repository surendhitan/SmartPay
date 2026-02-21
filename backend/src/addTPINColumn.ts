import pool from './config/db';

/**
 * Migration script to add TPIN column to users table
 */
const addTPINColumn = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔧 Adding TPIN column to users table...');

        // Check if column already exists
        const [columns]: any = await connection.query(
            `SHOW COLUMNS FROM users LIKE 'tpin'`
        );

        if (columns.length > 0) {
            console.log('   ℹ️  TPIN column already exists');
            connection.release();
            return;
        }

        // Add TPIN column
        await connection.query(`
            ALTER TABLE users 
            ADD COLUMN tpin VARCHAR(255) NULL COMMENT 'Transaction PIN (hashed)'
        `);

        console.log('   ✅ TPIN column added successfully');
        connection.release();

    } catch (error) {
        console.error('❌ Error adding TPIN column:', error);
        throw error;
    }
};

// Run if executed directly
if (require.main === module) {
    addTPINColumn()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}

export default addTPINColumn;
