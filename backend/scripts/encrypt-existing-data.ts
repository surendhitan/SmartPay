/**
 * Data Migration Script
 * Encrypts existing data in the database
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { encryptUserData, encryptTransactionData, encryptCardData, encryptBankAccountData } from '../src/services/databaseEncryption';

dotenv.config();

// Database configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'smartpay_v3'
};

const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message: string, color: keyof typeof colors = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

async function migrateUsers(connection: mysql.Connection) {
    log('\n📊 Migrating Users Table...', 'cyan');

    try {
        // Get all users
        const [users] = await connection.execute('SELECT * FROM users');

        if (!Array.isArray(users) || users.length === 0) {
            log('   No users to migrate', 'yellow');
            return;
        }

        log(`   Found ${users.length} users to encrypt`, 'blue');

        let encrypted = 0;
        let skipped = 0;

        for (const user of users as any[]) {
            try {
                // Check if already encrypted (encrypted data contains ':')
                const isAlreadyEncrypted = user.email?.includes(':') || user.phoneNumber?.includes(':');

                if (isAlreadyEncrypted) {
                    skipped++;
                    continue;
                }

                // Encrypt user data
                const encryptedUser = encryptUserData({
                    email: user.email,
                    phoneNumber: user.phoneNumber,
                    vpa: user.vpa,
                    bankAccount: user.bankAccount,
                    ifscCode: user.ifscCode
                });

                // Update database
                await connection.execute(
                    `UPDATE users 
                    SET email = ?, phoneNumber = ?, vpa = ?, bankAccount = ?, ifscCode = ? 
                    WHERE id = ?`,
                    [
                        encryptedUser.email,
                        encryptedUser.phoneNumber,
                        encryptedUser.vpa,
                        encryptedUser.bankAccount,
                        encryptedUser.ifscCode,
                        user.id
                    ]
                );

                encrypted++;

            } catch (error) {
                log(`   ❌ Failed to encrypt user ${user.id}: ${error}`, 'red');
            }
        }

        log(`   ✅ Encrypted ${encrypted} users`, 'green');
        log(`   ⏭️  Skipped ${skipped} users (already encrypted)`, 'yellow');

    } catch (error) {
        log(`   ❌ Error migrating users: ${error}`, 'red');
        throw error;
    }
}

async function migrateTransactions(connection: mysql.Connection) {
    log('\n📊 Migrating Transactions Table...', 'cyan');

    try {
        // Get all transactions
        const [transactions] = await connection.execute('SELECT * FROM transactions');

        if (!Array.isArray(transactions) || transactions.length === 0) {
            log('   No transactions to migrate', 'yellow');
            return;
        }

        log(`   Found ${transactions.length} transactions to encrypt`, 'blue');

        let encrypted = 0;
        let skipped = 0;

        for (const txn of transactions as any[]) {
            try {
                // Check if already encrypted
                const isAlreadyEncrypted = txn.recipientVpa?.includes(':') || txn.note?.includes(':');

                if (isAlreadyEncrypted) {
                    skipped++;
                    continue;
                }

                // Encrypt transaction data
                const encryptedTxn = encryptTransactionData({
                    recipientVpa: txn.recipientVpa,
                    note: txn.note
                });

                // Update database
                await connection.execute(
                    `UPDATE transactions 
                    SET recipientVpa = ?, note = ? 
                    WHERE id = ?`,
                    [
                        encryptedTxn.recipientVpa,
                        encryptedTxn.note,
                        txn.id
                    ]
                );

                encrypted++;

            } catch (error) {
                log(`   ❌ Failed to encrypt transaction ${txn.id}: ${error}`, 'red');
            }
        }

        log(`   ✅ Encrypted ${encrypted} transactions`, 'green');
        log(`   ⏭️  Skipped ${skipped} transactions (already encrypted)`, 'yellow');

    } catch (error) {
        log(`   ❌ Error migrating transactions: ${error}`, 'red');
        throw error;
    }
}

async function addEncryptionMetadata(connection: mysql.Connection) {
    log('\n📊 Adding Encryption Metadata...', 'cyan');

    try {
        // Add encryption metadata columns if they don't exist
        const tables = [
            { name: 'users', column: 'encrypted_at' },
            { name: 'transactions', column: 'encrypted_at' }
        ];

        for (const table of tables) {
            try {
                await connection.execute(
                    `ALTER TABLE ${table.name} 
                    ADD COLUMN IF NOT EXISTS ${table.column} TIMESTAMP NULL,
                    ADD COLUMN IF NOT EXISTS encryption_version VARCHAR(10) DEFAULT 'v1'`
                );

                log(`   ✅ Added metadata to ${table.name}`, 'green');
            } catch (error: any) {
                if (error.code === 'ER_DUP_FIELDNAME') {
                    log(`   ⏭️  Metadata already exists in ${table.name}`, 'yellow');
                } else {
                    throw error;
                }
            }
        }

        // Update encryption timestamp
        await connection.execute(
            `UPDATE users SET encrypted_at = NOW(), encryption_version = 'v1' WHERE encrypted_at IS NULL`
        );

        await connection.execute(
            `UPDATE transactions SET encrypted_at = NOW(), encryption_version = 'v1' WHERE encrypted_at IS NULL`
        );

        log('   ✅ Encryption metadata updated', 'green');

    } catch (error) {
        log(`   ❌ Error adding metadata: ${error}`, 'red');
        throw error;
    }
}

async function verifyEncryption(connection: mysql.Connection) {
    log('\n📊 Verifying Encryption...', 'cyan');

    try {
        // Check users
        const [users] = await connection.execute(
            'SELECT COUNT(*) as total, SUM(CASE WHEN email LIKE "%:%" THEN 1 ELSE 0 END) as encrypted FROM users WHERE email IS NOT NULL'
        );

        const userStats = (users as any[])[0];
        log(`   Users: ${userStats.encrypted}/${userStats.total} encrypted`, 'blue');

        // Check transactions
        const [transactions] = await connection.execute(
            'SELECT COUNT(*) as total, SUM(CASE WHEN recipientVpa LIKE "%:%" THEN 1 ELSE 0 END) as encrypted FROM transactions WHERE recipientVpa IS NOT NULL'
        );

        const txnStats = (transactions as any[])[0];
        log(`   Transactions: ${txnStats.encrypted}/${txnStats.total} encrypted`, 'blue');

        log('   ✅ Verification complete', 'green');

    } catch (error) {
        log(`   ❌ Error verifying encryption: ${error}`, 'red');
    }
}

async function main() {
    console.clear();
    log('╔══════════════════════════════════════════════════════════════════╗', 'cyan');
    log('║         SMARTPAY - DATA ENCRYPTION MIGRATION                     ║', 'cyan');
    log('╚══════════════════════════════════════════════════════════════════╝', 'cyan');

    log('\n⚠️  WARNING: This script will encrypt all existing data in the database', 'yellow');
    log('⚠️  Make sure you have a backup before proceeding!', 'yellow');
    log('\n🔑 Encryption Key:', process.env.ENCRYPTION_KEY ? 'Configured ✅' : 'Missing ❌', 'blue');

    if (!process.env.ENCRYPTION_KEY) {
        log('\n❌ ERROR: ENCRYPTION_KEY not found in environment variables', 'red');
        log('   Please set ENCRYPTION_KEY in your .env file', 'red');
        process.exit(1);
    }

    let connection: mysql.Connection | null = null;

    try {
        // Connect to database
        log('\n📡 Connecting to database...', 'blue');
        connection = await mysql.createConnection(dbConfig);
        log('   ✅ Connected to database', 'green');

        // Start transaction
        await connection.beginTransaction();
        log('   ✅ Transaction started', 'green');

        // Migrate users
        await migrateUsers(connection);

        // Migrate transactions
        await migrateTransactions(connection);

        // Add encryption metadata
        await addEncryptionMetadata(connection);

        // Commit transaction
        await connection.commit();
        log('\n✅ Transaction committed', 'green');

        // Verify encryption
        await verifyEncryption(connection);

        log('\n╔══════════════════════════════════════════════════════════════════╗', 'green');
        log('║         MIGRATION COMPLETED SUCCESSFULLY!                        ║', 'green');
        log('╚══════════════════════════════════════════════════════════════════╝', 'green');

    } catch (error) {
        log('\n❌ MIGRATION FAILED!', 'red');
        console.error(error);

        if (connection) {
            try {
                await connection.rollback();
                log('   ✅ Transaction rolled back', 'yellow');
            } catch (rollbackError) {
                log('   ❌ Failed to rollback transaction', 'red');
                console.error(rollbackError);
            }
        }

        process.exit(1);

    } finally {
        if (connection) {
            await connection.end();
            log('\n📡 Database connection closed', 'blue');
        }
    }
}

// Run migration
main().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
