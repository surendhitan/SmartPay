/**
 * Database Performance Optimization - Add Indexes
 * 
 * This migration adds indexes to frequently queried columns
 * to improve query performance significantly
 */

import pool from '../config/db';

async function addDatabaseIndexes() {
    const connection = await pool.getConnection();

    try {
        console.log('🔧 Adding database indexes for performance optimization...\n');

        // Users table indexes
        const userIndexes = [
            {
                name: 'idx_users_email',
                table: 'users',
                column: 'email',
                description: 'Index on email for faster login lookups'
            },
            {
                name: 'idx_users_vpa',
                table: 'users',
                column: 'vpa',
                description: 'Index on VPA/UPI ID for payment lookups'
            },
            {
                name: 'idx_users_phone',
                table: 'users',
                column: 'phoneNumber',
                description: 'Index on phone number for user searches'
            }
        ];

        // Transactions table indexes
        const transactionIndexes = [
            {
                name: 'idx_transactions_sender',
                table: 'transactions',
                column: 'senderId',
                description: 'Index on senderId for transaction history'
            },
            {
                name: 'idx_transactions_recipient',
                table: 'transactions',
                column: 'recipientId',
                description: 'Index on recipientId for received payments'
            },
            {
                name: 'idx_transactions_date',
                table: 'transactions',
                column: 'createdAt',
                description: 'Index on createdAt for date-based queries'
            },
            {
                name: 'idx_transactions_status',
                table: 'transactions',
                column: 'status',
                description: 'Index on status for filtering transactions'
            },
            {
                name: 'idx_transactions_type',
                table: 'transactions',
                column: 'type',
                description: 'Index on type (income/expense) for filtering'
            },
            {
                name: 'idx_transactions_id',
                table: 'transactions',
                column: 'transactionId',
                description: 'Index on transactionId for quick lookups'
            }
        ];

        // Admins table indexes
        const adminIndexes = [
            {
                name: 'idx_admins_username',
                table: 'admins',
                column: 'username',
                description: 'Index on username for admin login'
            },
            {
                name: 'idx_admins_email',
                table: 'admins',
                column: 'email',
                description: 'Index on email for admin lookups'
            }
        ];

        const allIndexes = [...userIndexes, ...transactionIndexes, ...adminIndexes];

        // Add each index
        for (const index of allIndexes) {
            try {
                // Check if index already exists
                const [existingIndexes] = await connection.query(
                    `SHOW INDEX FROM ${index.table} WHERE Key_name = ?`,
                    [index.name]
                );

                if ((existingIndexes as any[]).length > 0) {
                    console.log(`ℹ️  Index ${index.name} already exists on ${index.table}.${index.column}`);
                } else {
                    // Create index
                    await connection.query(
                        `CREATE INDEX ${index.name} ON ${index.table}(${index.column})`
                    );
                    console.log(`✅ Created index: ${index.name}`);
                    console.log(`   Table: ${index.table}`);
                    console.log(`   Column: ${index.column}`);
                    console.log(`   Purpose: ${index.description}\n`);
                }
            } catch (error: any) {
                // Check if error is because index already exists
                if (error.code === 'ER_DUP_KEYNAME') {
                    console.log(`ℹ️  Index ${index.name} already exists\n`);
                } else {
                    console.error(`❌ Failed to create index ${index.name}:`, error.message);
                }
            }
        }

        console.log('\n✅ Database indexing completed successfully!\n');
        console.log('Performance improvements:');
        console.log('  - Faster user lookups by email, VPA, and phone');
        console.log('  - Faster transaction history queries');
        console.log('  - Faster admin authentication');
        console.log('  - Better overall query performance\n');

    } catch (error) {
        console.error('❌ Error adding database indexes:', error);
        throw error;
    } finally {
        connection.release();
    }
}

// Run if executed directly
if (require.main === module) {
    addDatabaseIndexes()
        .then(() => {
            console.log('✅ Index migration completed');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Index migration failed:', error);
            process.exit(1);
        });
}

export default addDatabaseIndexes;
