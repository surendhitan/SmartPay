import pool from './config/db';

async function addColumn() {
    try {
        console.log('Attempting to add profilePicture column to users table...');
        await pool.execute('ALTER TABLE users ADD COLUMN profilePicture VARCHAR(255) DEFAULT "default"');
        console.log('Successfully added profilePicture column.');
    } catch (error: any) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('Column profilePicture already exists.');
        } else {
            console.error('Error adding column:', error);
        }
    } finally {
        process.exit(0);
    }
}

addColumn();
