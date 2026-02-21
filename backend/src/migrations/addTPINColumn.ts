import pool from '../config/db';

/**
 * Migration script to add TPIN column to users table
 */
const addTPINColumn = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('🔄 Starting TPIN column migration...');

        // Check if tpin column already exists
        const [columns]: any = await connection.query(`
            SHOW COLUMNS FROM users LIKE 'tpin'
        `);

        if (columns.length > 0) {
            console.log('✅ TPIN column already exists. No migration needed.');
            connection.release();
            return;
        }

        // Add tpin column to users table
        await connection.query(`
            ALTER TABLE users 
            ADD COLUMN tpin VARCHAR(255) NULL COMMENT 'Hashed Transaction PIN for payment authentication'
            AFTER password
        `);

        console.log('✅ TPIN column added successfully to users table!');

        connection.release();
        console.log('✅ Migration complete!');
    } catch (error) {
        console.error('❌ Error during TPIN migration:', error);
        throw error;
    }
};

// Run migration if this file is executed directly
if (require.main === module) {
    addTPINColumn()
        .then(() => {
            console.log('Migration completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Migration failed:', error);
            process.exit(1);
        });
}

export default addTPINColumn;
