import pool from './config/db';

async function addRewardsColumn() {
    try {
        console.log('Attempting to add totalRewards column to users table...');
        await pool.execute('ALTER TABLE users ADD COLUMN totalRewards DECIMAL(10, 2) DEFAULT 0.00');
        console.log('Successfully added totalRewards column.');
    } catch (error: any) {
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('Column totalRewards already exists.');
        } else {
            console.error('Error adding column:', error);
        }
    } finally {
        process.exit(0);
    }
}

addRewardsColumn();
