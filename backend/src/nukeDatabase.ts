import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { exec } from 'child_process';
import { promisify } from 'util';

dotenv.config();

const execAsync = promisify(exec);

const nukeDatabaseCompletely = async () => {
    try {
        console.log('🔥 Nuclear option: Completely removing database...\n');

        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
        });

        const dbName = process.env.DB_NAME || 'smartpay_db';

        // Step 1: Drop all tables with DISCARD TABLESPACE
        console.log('Step 1: Connecting to database...');
        try {
            await connection.query(`USE ${dbName}`);

            console.log('Step 2: Getting all tables...');
            const [tables]: any = await connection.query('SHOW TABLES');

            if (tables.length > 0) {
                console.log('Step 3: Discarding tablespaces...');
                await connection.query('SET FOREIGN_KEY_CHECKS = 0');

                for (const table of tables) {
                    const tableName = Object.values(table)[0];
                    try {
                        await connection.query(`ALTER TABLE ${tableName} DISCARD TABLESPACE`);
                        console.log(`  ✓ Discarded tablespace for ${tableName}`);
                    } catch (e: any) {
                        console.log(`  ⚠ Could not discard ${tableName}: ${e.message}`);
                    }
                }

                console.log('Step 4: Dropping tables...');
                for (const table of tables) {
                    const tableName = Object.values(table)[0];
                    await connection.query(`DROP TABLE IF EXISTS ${tableName}`);
                    console.log(`  ✓ Dropped ${tableName}`);
                }

                await connection.query('SET FOREIGN_KEY_CHECKS = 1');
            } else {
                console.log('No tables found.');
            }
        } catch (e: any) {
            console.log(`Database might not exist: ${e.message}`);
        }

        // Step 5: Drop and recreate database
        console.log('\nStep 5: Dropping database...');
        await connection.query(`DROP DATABASE IF EXISTS ${dbName}`);
        console.log('  ✓ Database dropped');

        console.log('Step 6: Creating fresh database...');
        await connection.query(`CREATE DATABASE ${dbName}`);
        console.log('  ✓ Database created');

        await connection.end();

        console.log('\n✅ SUCCESS! Database completely nuked and recreated!');
        console.log('📝 Next step: Run "npm run dev" to create tables\n');

        process.exit(0);
    } catch (error: any) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

nukeDatabaseCompletely();
