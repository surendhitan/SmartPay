import { Router, Request, Response } from 'express';
import BlockchainService from '../services/BlockchainService';

const router = Router();

/**
 * ============================================================================
 * BLOCKCHAIN ROUTES - Account-Based Audit & Verification
 * ============================================================================
 */

// Get user/account blockchain history
router.get('/account/:email', async (req: Request, res: Response) => {
    try {
        const { email } = req.params;
        const limit = parseInt(req.query.limit as string) || 20;

        console.log(`📋 Fetching blockchain records for account: ${email}`);

        const records = await BlockchainService.getAccountBlockchain(email, limit);

        res.json({
            success: true,
            message: `Retrieved ${records.length} blockchain records for account`,
            email,
            recordCount: records.length,
            records: records.map((record: any) => ({
                id: record.id,
                hash: record.hash,
                previousHash: record.previous_hash,
                timestamp: record.timestamp,
                data: JSON.parse(record.data),
                nonce: record.nonce
            }))
        });
    } catch (error: any) {
        console.error('Error fetching account blockchain:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve blockchain records',
            error: error.message
        });
    }
});

// Get user ID blockchain history
router.get('/user/:userId', async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;
        const limit = parseInt(req.query.limit as string) || 20;

        console.log(`📋 Fetching blockchain records for user ID: ${userId}`);

        const records = await BlockchainService.getUserBlockchain(parseInt(userId), limit);

        res.json({
            success: true,
            message: `Retrieved ${records.length} blockchain records for user`,
            userId,
            recordCount: records.length,
            records: records.map((record: any) => ({
                id: record.id,
                hash: record.hash,
                previousHash: record.previous_hash,
                timestamp: record.timestamp,
                data: JSON.parse(record.data),
                nonce: record.nonce
            }))
        });
    } catch (error: any) {
        console.error('Error fetching user blockchain:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve blockchain records',
            error: error.message
        });
    }
});

// Get full blockchain ledger
router.get('/ledger', async (req: Request, res: Response) => {
    try {
        const limit = parseInt(req.query.limit as string) || 50;

        console.log(`📋 Fetching blockchain ledger (limit: ${limit})`);

        const chain = await BlockchainService.getChain(limit);

        res.json({
            success: true,
            message: `Retrieved ${chain.length} blockchain blocks`,
            blockCount: chain.length,
            blocks: chain.map((block: any) => ({
                id: block.id,
                hash: block.hash,
                previousHash: block.previous_hash,
                timestamp: block.timestamp,
                data: JSON.parse(block.data),
                nonce: block.nonce
            }))
        });
    } catch (error: any) {
        console.error('Error fetching blockchain ledger:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve blockchain ledger',
            error: error.message
        });
    }
});

// Verify blockchain integrity
router.post('/verify', async (req: Request, res: Response) => {
    try {
        console.log(`🔐 Verifying blockchain integrity...`);

        const verification = await BlockchainService.verifyChain();

        res.json({
            success: verification.valid,
            message: verification.message,
            verified: verification.valid,
            timestamp: new Date().toISOString()
        });
    } catch (error: any) {
        console.error('Error verifying blockchain:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify blockchain',
            error: error.message
        });
    }
});

// Get login history for admin/security purposes
router.get('/login-history/:email', async (req: Request, res: Response) => {
    try {
        const { email } = req.params;

        console.log(`📋 Fetching login history for: ${email}`);

        const records = await BlockchainService.getAccountBlockchain(email, 100);
        
        const loginRecords = records
            .filter((record: any) => JSON.parse(record.data).action === 'LOGIN')
            .slice(0, 20)
            .map((record: any) => {
                const data = JSON.parse(record.data);
                return {
                    timestamp: record.timestamp,
                    action: data.action,
                    ipAddress: data.ipAddress,
                    deviceInfo: data.deviceInfo,
                    status: data.accountStatus,
                    blockHash: record.hash,
                    verified: true
                };
            });

        res.json({
            success: true,
            message: `Retrieved ${loginRecords.length} login records`,
            email,
            loginCount: loginRecords.length,
            loginHistory: loginRecords
        });
    } catch (error: any) {
        console.error('Error fetching login history:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to retrieve login history',
            error: error.message
        });
    }
});

export default router;
