import pool from '../config/db';
import crypto from 'crypto';

interface BlockData {
    userId?: number;
    userEmail?: string;
    userName?: string;
    role: 'user' | 'admin';
    action: string;
    timestamp: number;
    details?: string;
    accountStatus?: string;
    ipAddress?: string;
    deviceInfo?: string;
    transactionId?: string;
}

class BlockchainService {

    private calculateHash(index: number, previousHash: string, timestamp: number, data: BlockData, nonce: number): string {
        const str = index + previousHash + timestamp + JSON.stringify(data) + nonce;
        return crypto.createHash('sha256').update(str).digest('hex');
    }

    /**
     * Add a new block to the blockchain with enhanced account-based logging
     * @param data Block data including user account details
     * @returns Block information with hash
     */
    public async addBlock(data: BlockData): Promise<any> {
        try {
            // Get the latest block
            const [rows]: any = await pool.execute(
                'SELECT * FROM blockchain_ledger ORDER BY id DESC LIMIT 1'
            );

            const latestBlock = rows[0];
            const newIndex = latestBlock.id + 1;
            const previousHash = latestBlock.hash;
            const timestamp = Date.now();
            let nonce = 0;
            let hash = this.calculateHash(newIndex, previousHash, timestamp, data, nonce);

            // Simple "Proof of Work" simulation (optional, keeping it fast for now)
            // while (!hash.startsWith("00")) {
            //     nonce++;
            //     hash = this.calculateHash(newIndex, previousHash, timestamp, data, nonce);
            // }

            const enrichedData = {
                ...data,
                blockIndex: newIndex,
                chainVerified: true,
                recordedAt: new Date().toISOString()
            };

            await pool.execute(
                `INSERT INTO blockchain_ledger (previous_hash, hash, timestamp, data, nonce) VALUES (?, ?, FROM_UNIXTIME(?), ?, ?)`,
                [previousHash, hash, timestamp / 1000, JSON.stringify(enrichedData), nonce]
            );

            console.log(`✅ Blockchain Block #${newIndex} Added`);
            console.log(`   Action: ${data.action}`);
            console.log(`   User: ${data.userEmail} (${data.role})`);
            console.log(`   Hash: ${hash.substring(0, 16)}...`);

            return {
                index: newIndex,
                previousHash,
                hash,
                timestamp,
                data: enrichedData,
                nonce
            };

        } catch (error) {
            console.error('Error adding block to chain:', error);
            throw error; // Re-throw to handle in controller if needed, or just log
        }
    }

    /**
     * Get blockchain records for a specific user
     * @param userId User ID to fetch records for
     * @param limit Number of records to fetch
     */
    public async getUserBlockchain(userId: number, limit: number = 20): Promise<any[]> {
        try {
            const [rows]: any = await pool.execute(
                `SELECT * FROM blockchain_ledger 
                 WHERE JSON_EXTRACT(data, '$.userId') = ? 
                 ORDER BY id DESC LIMIT ?`,
                [userId, limit]
            );
            return rows;
        } catch (error) {
            console.error('Error fetching user blockchain:', error);
            return [];
        }
    }

    /**
     * Get blockchain records for a specific account email
     * @param email User email to fetch records for
     * @param limit Number of records to fetch
     */
    public async getAccountBlockchain(email: string, limit: number = 20): Promise<any[]> {
        try {
            const [rows]: any = await pool.execute(
                `SELECT * FROM blockchain_ledger 
                 WHERE JSON_EXTRACT(data, '$.userEmail') = ? 
                 ORDER BY id DESC LIMIT ?`,
                [email, limit]
            );
            return rows;
        } catch (error) {
            console.error('Error fetching account blockchain:', error);
            return [];
        }
    }

    /**
     * Get full blockchain ledger
     * @param limit Number of recent records to fetch
     */
    public async getChain(limit: number = 10): Promise<any[]> {
        const [rows]: any = await pool.execute(
            'SELECT * FROM blockchain_ledger ORDER BY id DESC LIMIT ?',
            [limit]
        );
        return rows;
    }

    /**
     * Verify blockchain integrity
     * @returns Verification result
     */
    public async verifyChain(): Promise<{ valid: boolean; message: string }> {
        try {
            const [rows]: any = await pool.execute(
                'SELECT * FROM blockchain_ledger ORDER BY id ASC'
            );

            for (let i = 1; i < rows.length; i++) {
                const currentBlock = rows[i];
                const previousBlock = rows[i - 1];

                // Verify previous hash matches
                if (currentBlock.previous_hash !== previousBlock.hash) {
                    return {
                        valid: false,
                        message: `Blockchain verification failed at block ${currentBlock.id}`
                    };
                }

                // Verify hash integrity
                const recalculatedHash = this.calculateHash(
                    currentBlock.id,
                    currentBlock.previous_hash,
                    Math.floor(currentBlock.timestamp.getTime() / 1000),
                    JSON.parse(currentBlock.data),
                    currentBlock.nonce
                );

                if (recalculatedHash !== currentBlock.hash) {
                    return {
                        valid: false,
                        message: `Hash mismatch at block ${currentBlock.id}`
                    };
                }
            }

            return {
                valid: true,
                message: `Blockchain verified successfully (${rows.length} blocks)`
            };
        } catch (error) {
            console.error('Error verifying blockchain:', error);
            return {
                valid: false,
                message: 'Blockchain verification failed'
            };
        }
    }
}

export default new BlockchainService();
