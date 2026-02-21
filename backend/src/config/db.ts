import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create connection pool with enhanced configuration
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    connectTimeout: 10000, // 10 seconds
    // Handle connection errors
    timezone: '+00:00'
});

/**
 * Test database connection
 * Should be called on application startup
 */
export async function testDatabaseConnection(retries = 5, delay = 2000): Promise<boolean> {
    for (let i = 0; i < retries; i++) {
        let connection;
        try {
            console.log(`🔌 Testing database connection (Attempt ${i + 1}/${retries})...`);
            connection = await pool.getConnection();

            // Test query
            await connection.query('SELECT 1');

            console.log('✅ Database connection successful');
            console.log(`   Host: ${process.env.DB_HOST}`);
            console.log(`   Database: ${process.env.DB_NAME}`);
            console.log(`   User: ${process.env.DB_USER}\n`);

            return true;
        } catch (error: any) {
            console.error(`⚠️ Connection attempt ${i + 1} failed:`, error.message);

            if (i < retries - 1) {
                console.log(`⏳ Retrying in ${delay / 1000} seconds...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                console.error('\n❌ DATABASE CONNECTION FAILED AFTER MULTIPLE ATTEMPTS\n');
                console.error('Full Error:', JSON.stringify(error, null, 2));
                console.error('\nPlease check:');
                console.error('  1. MySQL server is running (Attempt to start XAMPP/WAMP MySQL)');
                console.error('  2. Database credentials in .env are correct');
                console.error(`  3. Host: ${process.env.DB_HOST} (Try 127.0.0.1)`);
                console.error(`  4. Port: 3306 (Default)`);

                return false;
            }
        } finally {
            if (connection) {
                connection.release();
            }
        }
    }
    return false;
}

/**
 * Gracefully close database connection pool
 */
export async function closeDatabaseConnection(): Promise<void> {
    try {
        await pool.end();
        console.log('✅ Database connection pool closed');
    } catch (error) {
        console.error('❌ Error closing database connection:', error);
    }
}

// Handle process termination
process.on('SIGINT', async () => {
    console.log('\n🛑 Received SIGINT, closing database connection...');
    await closeDatabaseConnection();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n🛑 Received SIGTERM, closing database connection...');
    await closeDatabaseConnection();
    process.exit(0);
});

export default pool;
