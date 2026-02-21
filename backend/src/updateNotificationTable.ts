import pool from './config/db';

const updateNotificationTable = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Database connected for schema update.');

        // Add template column to admin_notification_settings
        try {
            await connection.query(`
                ALTER TABLE admin_notification_settings
                ADD COLUMN template TEXT;
            `);
            console.log('✅ Added template column to admin_notification_settings.');
        } catch (error: any) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log('ℹ️ template column already exists.');
            } else {
                throw error;
            }
        }

        // Seed default templates
        const defaultTemplates: any = {
            'autoNotifyNewUser': 'Welcome to SmartPay! We are excited to have you on board.',
            'autoNotifyTransaction': 'Your transaction of ₹{amount} was successful.',
            'autoNotifyLowBalance': 'Alert: Your balance is low (₹{balance}). Please load money.',
            'autoNotifyPromotion': 'Special Offer: Get 5% cashback on your next recharge!'
        };

        for (const [key, template] of Object.entries(defaultTemplates)) {
            await connection.query(`
                UPDATE admin_notification_settings 
                SET template = ? 
                WHERE settingKey = ? AND (template IS NULL OR template = '')
            `, [template, key]);
        }
        console.log('✅ Default templates seeded.');

        connection.release();
        console.log('✅ Schema update complete!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error updating schema:', error);
        process.exit(1);
    }
};

updateNotificationTable();
