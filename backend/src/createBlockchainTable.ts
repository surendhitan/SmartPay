import pool from './config/db';

const createBlockchainTable = async () => {
    try {
        console.log('Creating blockchain_ledger table...');

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS blockchain_ledger (
                id INT AUTO_INCREMENT PRIMARY KEY,
                previous_hash VARCHAR(255) NOT NULL,
                hash VARCHAR(255) NOT NULL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                data JSON,
                nonce INT DEFAULT 0
            )
        `);

        // Check if genesis block exists, if not create it
        const [rows]: any = await pool.execute('SELECT count(*) as count FROM blockchain_ledger');
        if (rows[0].count === 0) {
            console.log('Creating Genesis Block...');
            const genesisData = JSON.stringify({ message: "Genesis Block", timestamp: Date.now() });
            const genesisHash = "0000000000000000000000000000000000000000000000000000000000000000"; // Simplified genesis hash

            await pool.execute(
                `INSERT INTO blockchain_ledger (previous_hash, hash, data, nonce) VALUES (?, ?, ?, ?)`,
                ['0', genesisHash, genesisData, 0]
            );
        }

        console.log('Blockchain table setup complete.');
        process.exit(0);
    } catch (error) {
        console.error('Error creating blockchain table:', error);
        process.exit(1);
    }
};

createBlockchainTable();
