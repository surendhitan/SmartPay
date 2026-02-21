import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import paymentRoutes from './routes/paymentRoutes';
import billRoutes from './routes/billRoutes';
import adminRoutes from './routes/adminRoutes';
import userRoutes from './routes/userRoutes';
import gatewayRoutes from './routes/gatewayRoutes';
import blockchainRoutes from './routes/blockchainRoutes';
import loanRoutes from './routes/loanRoutes';
import supportRoutes from './routes/supportRoutes';
import initDB from './dbInit';
import { validateEnvironment } from './config/validateEnv';
import { testDatabaseConnection } from './config/db';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

app.get('/', (req, res) => {
    res.send('SmartPay Backend is running!');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/user', supportRoutes); // Support/Help Center routes
app.use('/api/blockchain', blockchainRoutes);
app.use('/api/loans', loanRoutes);
app.use('/api', gatewayRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        ...(process.env.NODE_ENV !== 'production' && { error: err.message })
    });
});

/**
 * Start the server with proper initialization
 */
async function startServer() {
    try {
        console.log('\n🚀 Starting SmartPay Backend... (Database Check Complete)\n');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        // Step 1: Validate environment variables
        validateEnvironment();

        // Step 2: Test database connection
        const dbConnected = await testDatabaseConnection();
        if (!dbConnected) {
            console.error('❌ Failed to connect to database. Exiting...\n');
            process.exit(1);
        }

        // Step 3: Initialize database (create tables if needed)
        console.log('🔧 Initializing database schema...');
        await initDB();
        console.log('✅ Database schema initialized\n');

        // Step 4: Start Express server
        app.listen(port, '0.0.0.0', () => {
            // Get network IP for mobile access
            const networkInterfaces = require('os').networkInterfaces();
            let ip = 'localhost';
            for (const name of Object.keys(networkInterfaces)) {
                for (const net of networkInterfaces[name]) {
                    if (net.family === 'IPv4' && !net.internal) {
                        ip = net.address;
                        break;
                    }
                }
            }

            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('✅ SmartPay Backend is ready!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log(`\n📡 Server Information:`);
            console.log(`   Port: ${port}`);
            console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`\n🔗 Access URLs:`);
            console.log(`   Local:   http://localhost:${port}`);
            console.log(`   Network: http://${ip}:${port}`);
            console.log(`\n📱 Mobile App Configuration:`);
            console.log(`   Update mobile/src/config.ts with: ${ip}`);
            console.log(`\n🏥 Health Check:`);
            console.log(`   http://${ip}:${port}/health`);
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        });

    } catch (error: any) {
        console.error('\n❌ Failed to start server:', error.message);
        console.error('\nStack trace:', error.stack);
        process.exit(1);
    }
}

// Start the server
startServer();

