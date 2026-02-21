import { Request, Response } from 'express';
import pool from '../config/db';

export const getBillCategories = async (req: Request, res: Response) => {
    // Static list for now, could be DB driven
    const categories = [
        { id: 'mobile_prepaid', name: 'Mobile Recharge', icon: 'Smartphone' },
        { id: 'dth', name: 'DTH', icon: 'Tv' },
        { id: 'electricity', name: 'Electricity', icon: 'Zap' },
        { id: 'fastag', name: 'FASTag', icon: 'Truck' },
        { id: 'broadband', name: 'Broadband', icon: 'Wifi' },
    ];
    res.json(categories);
};

export const getElectricityStates = async (req: Request, res: Response) => {
    try {
        const states = [
            { id: 'MH', name: 'Maharashtra' },
            { id: 'DL', name: 'Delhi' },
            { id: 'UP', name: 'Uttar Pradesh' },
            { id: 'KA', name: 'Karnataka' },
            { id: 'WB', name: 'West Bengal' },
            { id: 'TN', name: 'Tamil Nadu' },
            { id: 'GJ', name: 'Gujarat' },
            { id: 'RJ', name: 'Rajasthan' },
        ];
        res.json({ success: true, states });
    } catch (error) {
        console.error('Get states error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch states' });
    }
};

export const getElectricityBoards = async (req: Request, res: Response) => {
    try {
        const { state } = req.query;

        // Mock data mapping
        const allBoards: any = {
            'MH': [
                { id: 'MAHAVITARAN', name: 'Mahavitaran (MSEDCL)', paramName: 'Consumer Number' },
                { id: 'ADANI_MUM', name: 'Adani Electricity Mumbai', paramName: 'Account Number' },
                { id: 'TATA_MUM', name: 'Tata Power Mumbai', paramName: 'Consumer Number' },
                { id: 'BEST', name: 'BEST Mumbai', paramName: 'Consumer Number' },
            ],
            'DL': [
                { id: 'BSES_RAJ', name: 'BSES Rajdhani', paramName: 'CA Number' },
                { id: 'BSES_YAM', name: 'BSES Yamuna', paramName: 'CA Number' },
                { id: 'TATA_DDL', name: 'Tata Power DDL', paramName: 'CA Number' },
            ],
            'UP': [
                { id: 'UPPCL_RURAL', name: 'UPPCL - Rural', paramName: 'Consumer Number' },
                { id: 'UPPCL_URBAN', name: 'UPPCL - Urban', paramName: 'Account Number' },
                { id: 'KESCO', name: 'KESCO - Kanpur', paramName: 'Consumer Number' },
                { id: 'NOIDA_POWER', name: 'Noida Power Company', paramName: 'Consumer Number' },
            ],
            'KA': [
                { id: 'BESCOM', name: 'Bangalore Electricity Supply (BESCOM)', paramName: 'Account ID' },
                { id: 'HESCOM', name: 'Hubli Electricity Supply (HESCOM)', paramName: 'Account ID' },
                { id: 'GESCOM', name: 'Gulbarga Electricity Supply (GESCOM)', paramName: 'Account ID' },
            ],
            'WB': [
                { id: 'WBSEDCL', name: 'West Bengal State Electricity', paramName: 'Consumer ID' },
                { id: 'CESC', name: 'CESC Kolkata', paramName: 'Consumer Number' },
            ],
            'TN': [
                { id: 'TNEB', name: 'TNEB (TANGEDCO)', paramName: 'Consumer Number' },
            ],
            'GJ': [
                { id: 'DGVCL', name: 'Dakshin Gujarat Vij (DGVCL)', paramName: 'Consumer Number' },
                { id: 'MGVCL', name: 'Madhya Gujarat Vij (MGVCL)', paramName: 'Consumer Number' },
                { id: 'PGVCL', name: 'Paschim Gujarat Vij (PGVCL)', paramName: 'Consumer Number' },
                { id: 'UGVCL', name: 'Uttar Gujarat Vij (UGVCL)', paramName: 'Consumer Number' },
                { id: 'TORRENT_POWER', name: 'Torrent Power', paramName: 'Service Number' },
            ],
            'RJ': [
                { id: 'JVVNL', name: 'Jaipur Vidyut Vitran (JVVNL)', paramName: 'K Number' },
                { id: 'AVVNL', name: 'Ajmer Vidyut Vitran (AVVNL)', paramName: 'K Number' },
                { id: 'JDVVNL', name: 'Jodhpur Vidyut Vitran (JdVVNL)', paramName: 'K Number' },
            ],
        };

        const boards = allBoards[state as string] || [];
        res.json({ success: true, boards });
    } catch (error) {
        console.error('Get boards error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch boards' });
    }
};

export const payBill = async (req: Request, res: Response) => {
    const { userId, categoryId, amount, billerName, billNumber } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check user balance
        const [userRows]: any = await connection.execute('SELECT balance FROM users WHERE id = ?', [userId]);
        const user = userRows[0];

        if (!user || user.balance < amount) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }

        // 2. Deduct balance
        await connection.execute('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, userId]);

        // 3. Log transaction
        const transactionId = 'BILL' + Date.now().toString().slice(-8);
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, amount, type, category, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                null, // recipientId is null for external billers
                amount,
                'bill_payment', // type
                'expense',      // category
                `Paid ${billerName}`,
                `${categoryId.toUpperCase()} - ${billNumber}`,
                'completed',
                'wallet',
                transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Bill Payment Successful',
            transactionId,
        });

    } catch (error) {
        await connection.rollback();
        console.error('Bill payment error:', error);
        res.status(500).json({ success: false, message: 'Bill payment failed' });
    } finally {
        connection.release();
    }
};

export const fetchBillDetails = async (req: Request, res: Response) => {
    try {
        const { categoryId, billNumber } = req.query;

        if (!categoryId || !billNumber) {
            return res.status(400).json({ success: false, message: 'Missing required parameters' });
        }

        // Mock bill data logic
        const mockNames = ['John Doe', 'Jane Smith', 'Royal Enterprises', 'Apex Solutions', 'Global Traders'];
        const randomName = mockNames[Math.floor(Math.random() * mockNames.length)];

        let amount = 0;
        let isDue = false;

        // If bill number ends in 0, say no due (due null)
        if (billNumber.toString().endsWith('0')) {
            amount = 0;
            isDue = false;
        } else {
            amount = Math.floor(Math.random() * (5000 - 500 + 1) + 500); // 500 to 5000
            isDue = true;
        }

        res.json({
            success: true,
            billDetails: {
                consumerId: billNumber,
                consumerName: randomName,
                amount: isDue ? amount : null,
                dueDate: '2026-02-15',
                isDue
            }
        });

    } catch (error) {
        console.error('Fetch bill error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch bill details' });
    }
};

export const getMobileOperators = async (req: Request, res: Response) => {
    try {
        const operators = [
            { id: 'airtel', name: 'Airtel', logo: 'airtel' },
            { id: 'jio', name: 'Jio', logo: 'jio' },
            { id: 'vi', name: 'Vi (Vodafone Idea)', logo: 'vi' },
            { id: 'bsnl', name: 'BSNL', logo: 'bsnl' },
            { id: 'mtnl', name: 'MTNL', logo: 'mtnl' },
        ];
        res.json({ success: true, operators });
    } catch (error) {
        console.error('Get operators error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch operators' });
    }
};

export const getRechargePlans = async (req: Request, res: Response) => {
    try {
        const { operatorId } = req.query;

        if (!operatorId) {
            return res.status(400).json({ success: false, message: 'Operator ID required' });
        }

        // Mock recharge plans - in production, these would come from operator APIs
        const allPlans = [
            // Popular Plans
            { id: 'p1', amount: 239, validity: '28 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Popular', popular: true },
            { id: 'p2', amount: 299, validity: '28 days', data: '2GB/day', description: 'Unlimited calls + 100 SMS/day + Disney+ Hotstar Mobile', category: 'Popular', popular: true },
            { id: 'p3', amount: 479, validity: '56 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Popular', popular: true },
            { id: 'p4', amount: 666, validity: '84 days', data: '1.5GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Popular', popular: true },

            // Data Plans
            { id: 'd1', amount: 155, validity: '24 days', data: '1GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Data', popular: false },
            { id: 'd2', amount: 209, validity: '21 days', data: '1GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Data', popular: false },
            { id: 'd3', amount: 359, validity: '28 days', data: '2.5GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Data', popular: false },
            { id: 'd4', amount: 549, validity: '56 days', data: '2GB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Data', popular: false },

            // Unlimited Plans
            { id: 'u1', amount: 179, validity: '28 days', data: '2GB total', description: 'Truly unlimited calls + 300 SMS', category: 'Unlimited', popular: false },
            { id: 'u2', amount: 399, validity: '28 days', data: '2.5GB/day', description: 'Unlimited calls + Unlimited SMS + OTT benefits', category: 'Unlimited', popular: true },
            { id: 'u3', amount: 719, validity: '84 days', data: '2GB/day', description: 'Unlimited calls + 100 SMS/day + OTT benefits', category: 'Unlimited', popular: false },

            // Validity Plans
            { id: 'v1', amount: 99, validity: '18 days', data: '200MB/day', description: 'Unlimited calls + 100 SMS/day', category: 'Validity', popular: false },
            { id: 'v2', amount: 1799, validity: '365 days', data: '24GB total', description: 'Unlimited calls + 3600 SMS', category: 'Validity', popular: false },
            { id: 'v3', amount: 2999, validity: '365 days', data: '2.5GB/day', description: 'Unlimited calls + 100 SMS/day + OTT benefits', category: 'Validity', popular: true },

            // Roaming Plans
            { id: 'r1', amount: 2875, validity: '28 days', data: '2GB/day', description: 'International roaming + Unlimited calls in India', category: 'Roaming', popular: false },
            { id: 'r2', amount: 5751, validity: '56 days', data: '2GB/day', description: 'International roaming + Unlimited calls in India', category: 'Roaming', popular: false },

            // Top-up Plans
            { id: 't1', amount: 10, validity: 'As per base plan', data: '1GB', description: 'Data top-up only', category: 'Top-up', popular: false },
            { id: 't2', amount: 22, validity: 'As per base plan', data: '2GB', description: 'Data top-up only', category: 'Top-up', popular: false },
            { id: 't3', amount: 48, validity: 'As per base plan', data: '6GB', description: 'Data top-up only', category: 'Top-up', popular: false },
            { id: 't4', amount: 98, validity: 'As per base plan', data: '12GB', description: 'Data top-up only', category: 'Top-up', popular: false },
        ];

        res.json({ success: true, plans: allPlans });
    } catch (error) {
        console.error('Get recharge plans error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch recharge plans' });
    }
};

export const processMobileRecharge = async (req: Request, res: Response) => {
    const { userId, mobileNumber, operatorId, operatorName, planId, amount, planDescription, validity } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    if (!mobileNumber || mobileNumber.length !== 10) {
        return res.status(400).json({ success: false, message: 'Invalid mobile number' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check user balance
        const [userRows]: any = await connection.execute('SELECT balance FROM users WHERE id = ?', [userId]);
        const user = userRows[0];

        if (!user || user.balance < amount) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }

        // 2. Deduct balance
        await connection.execute('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, userId]);

        // 3. Log transaction
        const transactionId = 'RCH' + Date.now().toString().slice(-8);
        const note = planDescription ? `${mobileNumber} - ${planDescription} (${validity})` : `${mobileNumber} - Plan ID: ${planId}`;

        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, amount, type, category, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                null,
                amount,
                'mobile_recharge',
                'expense',
                `Mobile Recharge - ${operatorName}`,
                note,
                'completed',
                'wallet',
                transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'Mobile Recharge Successful',
            transactionId,
        });

    } catch (error) {
        await connection.rollback();
        console.error('Mobile recharge error:', error);
        res.status(500).json({ success: false, message: 'Mobile recharge failed' });
    } finally {
        connection.release();
    }
};

// ============================================================================
// DTH RECHARGE ENDPOINTS
// ============================================================================

export const getDTHOperators = async (req: Request, res: Response) => {
    try {
        const operators = [
            { id: 'tatasky', name: 'Tata Play (Tata Sky)', logo: 'tatasky' },
            { id: 'airtel-dth', name: 'Airtel Digital TV', logo: 'airtel' },
            { id: 'dish-tv', name: 'Dish TV', logo: 'dishtv' },
            { id: 'd2h', name: 'Videocon d2h', logo: 'd2h' },
            { id: 'sun-direct', name: 'Sun Direct', logo: 'sundirect' },
        ];
        res.json({ success: true, operators });
    } catch (error) {
        console.error('Get DTH operators error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch DTH operators' });
    }
};

export const getDTHPlans = async (req: Request, res: Response) => {
    try {
        const { operator } = req.params;

        if (!operator) {
            return res.status(400).json({ success: false, message: 'Operator ID required' });
        }

        let plans: any[] = [];

        // Tata Play Plans (formerly Tata Sky)
        if (operator === 'tatasky') {
            plans = [
                // Monthly
                { id: 'tp-1', amount: 176, validity: '1 Month', channels: 'Hindi Super Value HD', category: 'Popular', description: 'Best value pack for Hindi entertainment with HD channels.', popular: true },
                { id: 'tp-2', amount: 237, validity: '1 Month', channels: 'Tamil Thalaiva HD New', category: 'Regional', description: 'Complete entertainment for Tamil audience.', popular: false },
                { id: 'tp-3', amount: 499, validity: '1 Month', channels: 'Netflix Basic Combo', category: 'OTT Combo', description: 'Get Netflix Basic subscription along with your TV channels.', popular: true },
                { id: 'tp-4', amount: 350, validity: '1 Month', channels: 'Sports & Movies', category: 'Sports', description: '70+ channels including Star Sports HD & Sony Max.', popular: false },

                // Quarterly
                { id: 'tp-5', amount: 1000, validity: '3 Months', channels: 'Quarterly Value Pack', category: 'Validity', description: 'News, Entertainment and Kids channels for 3 months.', popular: true },

                // Add-ons
                { id: 'tp-6', amount: 60, validity: '1 Month', channels: 'Cartoon Network Forever', category: 'Add-on', description: 'Dedicated pack for Kids.', popular: false },
                { id: 'tp-7', amount: 87, validity: '1 Month', channels: 'Marathi Super Value HD', category: 'Regional', description: 'Best of Marathi entertainment.', popular: false },
            ];
        }

        // Airtel Digital TV Plans
        else if (operator === 'airtel-dth') {
            plans = [
                // Monthly
                { id: 'air-1', amount: 247, validity: '1 Month', channels: '74 Channels', category: 'Popular', description: 'Hindi Value Lite SD Pack. Good mix of news and entertainment.', popular: true },
                { id: 'air-2', amount: 218, validity: '1 Month', channels: '246 Channels', category: 'Regional', description: 'Tamil Entertainment SD Pack.', popular: false },
                { id: 'air-3', amount: 452, validity: '1 Month', channels: 'HD Premium', category: 'HD', description: 'Movies and Sports in High Definition.', popular: true },

                // 6 Months
                { id: 'air-4', amount: 899, validity: '6 Months', channels: '187 Channels', category: 'Validity', description: 'Hindi Basic HD 6 Month Plan. Long term savings.', popular: true },
                { id: 'air-5', amount: 1099, validity: '6 Months', channels: '246 Channels', category: 'Regional', description: 'Tamil Entertainment SD 6 Month Plan.', popular: false },

                // Annual
                { id: 'air-6', amount: 1599, validity: '1 Year', channels: '187 Channels', category: 'Validity', description: 'Hindi Basic SD 1 Year Plan. Best value for money.', popular: false },
                { id: 'air-7', amount: 2349, validity: '6 Months', channels: 'Family Kids Sports HD', category: 'Family', description: 'Complete family entertainment pack.', popular: false },
            ];
        }

        // Dish TV Plans
        else if (operator === 'dish-tv') {
            plans = [
                { id: 'dish-1', amount: 169, validity: '1 Month', channels: 'Classic Joy', category: 'Popular', description: 'Best budget pack for Hindi speaking audience.', popular: true },
                { id: 'dish-2', amount: 254, validity: '1 Month', channels: 'Family Saver', category: 'Family', description: 'Entertainment, Movies and News channels.', popular: false },
                { id: 'dish-3', amount: 377, validity: '1 Month', channels: 'Super Sports HD', category: 'HD', description: 'High definition sports and entertainment.', popular: true },
                { id: 'dish-4', amount: 999, validity: '6 Months', channels: 'Budget 6 Month', category: 'Validity', description: 'Long term savings on budget pack.', popular: false },
            ];
        }

        // D2H Plans
        else if (operator === 'd2h') {
            plans = [
                { id: 'd2h-1', amount: 150, validity: '1 Month', channels: 'Gold Pack', category: 'Popular', description: 'Handpicked channels for daily entertainment.', popular: true },
                { id: 'd2h-2', amount: 275, validity: '1 Month', channels: 'Diamond Pack', category: 'Family', description: 'Includes Kids, Sports and Movies.', popular: false },
                { id: 'd2h-3', amount: 450, validity: '1 Month', channels: 'Platinum HD', category: 'HD', description: 'Ultimate HD experience with maximum channels.', popular: true },
                { id: 'd2h-4', amount: 1600, validity: '1 Year', channels: 'Annual Gold', category: 'Validity', description: 'One year peaceful entertainment.', popular: false },
            ];
        }

        // Sun Direct Plans
        else if (operator === 'sun-direct') {
            plans = [
                { id: 'sun-1', amount: 149, validity: '1 Month', channels: 'Tamil Economy', category: 'Regional', description: 'All major Tamil channels included.', popular: true },
                { id: 'sun-2', amount: 149, validity: '1 Month', channels: 'Telugu Economy', category: 'Regional', description: 'Best Telugu channels pack.', popular: false },
                { id: 'sun-3', amount: 230, validity: '1 Month', channels: 'South Cinema + Sports', category: 'Sports', description: 'Movies and Cricket combo.', popular: true },
                { id: 'sun-4', amount: 1999, validity: '1 Year', channels: 'Mega South Pack', category: 'Validity', description: 'All south indian channels for 1 year.', popular: false },
            ];
        }

        // Generic Plans for unknown operators
        else {
            plans = [
                { id: 'gen-1', amount: 200, validity: '1 Month', channels: 'Standard Pack', category: 'Popular', description: 'Basic entertainment channels.', popular: true },
                { id: 'gen-2', amount: 350, validity: '1 Month', channels: 'Premium Pack', category: 'Popular', description: 'Movies, Sports and News.', popular: false },
            ];
        }

        res.json({ success: true, plans });
    } catch (error) {
        console.error('Get DTH plans error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch DTH plans' });
    }
};

export const processDTHRecharge = async (req: Request, res: Response) => {
    const { userId, subscriberId, operatorId, operatorName, planId, amount, planDetails } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    if (!subscriberId || subscriberId.length < 8) {
        return res.status(400).json({ success: false, message: 'Invalid subscriber ID' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check user balance
        const [userRows]: any = await connection.execute('SELECT balance FROM users WHERE id = ?', [userId]);
        const user = userRows[0];

        if (!user || user.balance < amount) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }

        // 2. Deduct balance
        await connection.execute('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, userId]);

        // 3. Log transaction
        const transactionId = 'DTH' + Date.now().toString().slice(-8);
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, amount, type, category, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                null,
                amount,
                'dth_recharge',
                'expense',
                `DTH Recharge - ${operatorName || 'DTH'}`,
                `Subscriber: ${subscriberId} - Plan: ${planDetails?.validity || 'N/A'}`,
                'completed',
                'wallet',
                transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'DTH Recharge Successful',
            transactionId,
        });

    } catch (error) {
        await connection.rollback();
        console.error('DTH recharge error:', error);
        res.status(500).json({ success: false, message: 'DTH recharge failed' });
    } finally {
        connection.release();
    }
};

export const getFASTagIssuers = async (req: Request, res: Response) => {
    try {
        // List of major NETC FASTag issuing banks
        const issuers = [
            { id: 'icici', name: 'ICICI Bank' },
            { id: 'sbi', name: 'State Bank of India' },
            { id: 'hdfc', name: 'HDFC Bank' },
            { id: 'axis', name: 'Axis Bank' },
            { id: 'kotak', name: 'Kotak Mahindra Bank' },
            { id: 'idfc', name: 'IDFC First Bank' },
            { id: 'indusind', name: 'IndusInd Bank' },
            { id: 'bob', name: 'Bank of Baroda' },
            { id: 'pnb', name: 'Punjab National Bank' },
            { id: 'canara', name: 'Canara Bank' },
            { id: 'union', name: 'Union Bank of India' },
            { id: 'federal', name: 'Federal Bank' },
            { id: 'sib', name: 'South Indian Bank' },
            { id: 'airtel', name: 'Airtel Payments Bank' },
            { id: 'equitas', name: 'Equitas Small Finance Bank' },
            { id: 'paytm', name: 'Paytm Payments Bank' },
        ];

        // Sort alphabetically
        issuers.sort((a, b) => a.name.localeCompare(b.name));

        res.json({ success: true, issuers });
    } catch (error) {
        console.error('Get FASTag issuers error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch FASTag issuers' });
    }
};

export const processFASTagRecharge = async (req: Request, res: Response) => {
    const { userId, vehicleNumber, operatorId, operatorName, amount } = req.body;

    if (!amount || amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Check user balance
        const [userRows]: any = await connection.execute('SELECT balance FROM users WHERE id = ?', [userId]);
        const user = userRows[0];

        if (!user || user.balance < amount) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }

        // 2. Deduct balance
        await connection.execute('UPDATE users SET balance = balance - ? WHERE id = ?', [amount, userId]);

        // 3. Log transaction
        const transactionId = 'FAST' + Date.now().toString().slice(-8);
        await connection.execute(
            `INSERT INTO transactions 
            (senderId, recipientId, amount, type, category, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                null,
                amount,
                'fastag_recharge',
                'expense',
                `FASTag Recharge - ${operatorName || 'FASTag'}`,
                `Vehicle: ${vehicleNumber}`,
                'completed',
                'wallet',
                transactionId
            ]
        );

        await connection.commit();

        res.json({
            success: true,
            message: 'FASTag Recharge Successful',
            transactionId,
        });

    } catch (error) {
        await connection.rollback();
        console.error('FASTag recharge error:', error);
        res.status(500).json({ success: false, message: 'FASTag recharge failed' });
    } finally {
        connection.release();
    }
};

export const getBroadbandOperators = async (req: Request, res: Response) => {
    try {
        const operators = [
            { id: 'jio-fiber', name: 'JioFiber', logo: 'jio' },
            { id: 'airtel-xstream', name: 'Airtel Xstream Fiber', logo: 'airtel' },
            { id: 'act', name: 'ACT Fibernet', logo: 'act' },
            { id: 'bsnl', name: 'BSNL Bharat Fiber', logo: 'bsnl' },
            { id: 'tataplay', name: 'Tata Play Fiber', logo: 'tataplay' },
            { id: 'you', name: 'You Broadband', logo: 'you' },
            { id: 'hathway', name: 'Hathway', logo: 'hathway' },
        ];
        res.json({ success: true, operators });
    } catch (error) {
        console.error('Get broadband ops error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch broadband operators' });
    }
};

export const getBroadbandPlans = async (req: Request, res: Response) => {
    try {
        const { operator } = req.params;

        let plans: any[] = [];

        // Generic plan structure for demo purposes, customized by operator name for realism
        if (operator === 'jio-fiber') {
            plans = [
                { id: 'jf-1', amount: 399, speed: '30 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Basic Plan: 30 Mbps speed, Unlimited Data', popular: true },
                { id: 'jf-2', amount: 699, speed: '100 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Standard Plan: 100 Mbps speed, Unlimited Data', popular: true },
                { id: 'jf-3', amount: 999, speed: '150 Mbps', data: 'Unlimited', validity: '30 Days', description: 'OTT Entertainment: 150 Mbps + 12 OTT Apps', popular: false },
                { id: 'jf-4', amount: 1499, speed: '300 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Professional: 300 Mbps + Netflix Basic + Prime', popular: false },
            ];
        } else if (operator === 'airtel-xstream') {
            plans = [
                { id: 'ax-1', amount: 499, speed: '40 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Basic: 40 Mbps with Unlimited Local/STD Calls', popular: false },
                { id: 'ax-2', amount: 799, speed: '100 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Standard: 100 Mbps + Xstream Premium', popular: true },
                { id: 'ax-3', amount: 999, speed: '200 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Entertainment: 200 Mbps + Disney+ Hotstar', popular: true },
                { id: 'ax-4', amount: 1499, speed: '300 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Professional: 300 Mbps + Netflix + Prime', popular: false },
            ];
        } else if (operator === 'act') {
            plans = [
                { id: 'act-1', amount: 549, speed: '40 Mbps', data: '1000 GB', validity: '30 Days', description: 'ACT Swift: 40 Mbps Speed', popular: false },
                { id: 'act-2', amount: 710, speed: '100 Mbps', data: 'Unlimited', validity: '30 Days', description: 'ACT Rapid Plus: 100 Mbps Speed', popular: true },
                { id: 'act-3', amount: 1085, speed: '150 Mbps', data: 'Unlimited', validity: '30 Days', description: 'ACT Blaze: 150 Mbps Speed + Netflix Support', popular: true },
                { id: 'act-4', amount: 1185, speed: '250 Mbps', data: 'Unlimited', validity: '30 Days', description: 'ACT Storm: 250 Mbps Speed for heavy usage', popular: false },
            ];
        } else {
            // Fallback/Generic Plans
            plans = [
                { id: 'gen-1', amount: 499, speed: '50 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Starter Pack', popular: true },
                { id: 'gen-2', amount: 799, speed: '100 Mbps', data: '1000 GB', validity: '30 Days', description: 'Value Pack', popular: true },
                { id: 'gen-3', amount: 999, speed: '150 Mbps', data: 'Unlimited', validity: '30 Days', description: 'Super Speed Pack', popular: false },
                { id: 'gen-4', amount: 5999, speed: '100 Mbps', data: 'Unlimited', validity: '365 Days', description: 'Annual Value Savings', popular: false },
            ];
        }

        res.json({ success: true, plans });
    } catch (error) {
        console.error('Get broadband plans error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch broadband plans' });
    }
};

export const getWaterBoards = async (req: Request, res: Response) => {
    try {
        const boards = [
            { id: 'djb', name: 'Delhi Jal Board', state: 'Delhi', paramName: 'K Number' },
            { id: 'bwssb', name: 'Bangalore Water Supply (BWSSB)', state: 'Karnataka', paramName: 'RR Number' },
            { id: 'hmwssb', name: 'Hyderabad Metro Water (HMWSSB)', state: 'Telangana', paramName: 'CAN Number' },
            { id: 'mcgm', name: 'MCGM Water Department', state: 'Maharashtra', paramName: 'Consumer No' },
            { id: 'kwa', name: 'Kerala Water Authority', state: 'Kerala', paramName: 'Consumer ID' },
            { id: 'twad', name: 'Tamil Nadu Water Board', state: 'Tamil Nadu', paramName: 'Connection No' },
            { id: 'phed', name: 'PHED Rajasthan', state: 'Rajasthan', paramName: 'Consumer ID' },
            { id: 'mp-jal', name: 'MP Jal Nigam', state: 'Madhya Pradesh', paramName: 'Consumer ID' },
            { id: 'hsud', name: 'Haryana Urban Development', state: 'Haryana', paramName: 'Consumer ID' },
            { id: 'cmwssb', name: 'Chennai Metro Water (CMWSSB)', state: 'Tamil Nadu', paramName: 'Consumer No' },
            { id: 'gwssb', name: 'Gujarat Water Supply', state: 'Gujarat', paramName: 'Consumer ID' },
            { id: 'upjn', name: 'Uttar Pradesh Jal Nigam', state: 'Uttar Pradesh', paramName: 'Consumer ID' },
            { id: 'pwssb', name: 'Punjab Water Supply', state: 'Punjab', paramName: 'Consumer No' },
            { id: 'owssb', name: 'Odisha Water Supply', state: 'Odisha', paramName: 'Consumer ID' },
            { id: 'kmc', name: 'Kolkata Municipal Corporation', state: 'West Bengal', paramName: 'Consumer No' },
        ];

        // Sort alphabetically
        boards.sort((a, b) => a.name.localeCompare(b.name));

        res.json({ success: true, boards });
    } catch (error) {
        console.error('Get water boards error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch water boards' });
    }
};

export const getGasProviders = async (req: Request, res: Response) => {
    try {
        const providers = [
            { id: 'igl', name: 'Indraprastha Gas Limited (IGL)', type: 'PNG', paramName: 'BP Number' },
            { id: 'mgl', name: 'Mahanagar Gas Limited (MGL)', type: 'PNG', paramName: 'CA Number' },
            { id: 'adani', name: 'Adani Total Gas', type: 'PNG', paramName: 'Customer ID' },
            { id: 'gujarat', name: 'Gujarat Gas Limited', type: 'PNG', paramName: 'Customer ID' },
            { id: 'gail', name: 'GAIL Gas Limited', type: 'PNG', paramName: 'BP Number' },
            { id: 'torrent', name: 'Torrent Gas', type: 'PNG', paramName: 'Customer ID' },
            { id: 'haryana', name: 'Haryana City Gas', type: 'PNG', paramName: 'Consumer No' },
            { id: 'sabarmati', name: 'Sabarmati Gas', type: 'PNG', paramName: 'Customer ID' },
            { id: 'indane', name: 'Indane Gas (LPG)', type: 'LPG', paramName: 'Mobile/LPG ID' },
            { id: 'bharat', name: 'Bharat Gas (LPG)', type: 'LPG', paramName: 'Mobile/LPG ID' },
            { id: 'hp', name: 'HP Gas (LPG)', type: 'LPG', paramName: 'Consumer ID' },
        ];

        // Sort alphabetically
        providers.sort((a, b) => a.name.localeCompare(b.name));

        res.json({ success: true, providers });
    } catch (error) {
        console.error('Get gas providers error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch gas providers' });
    }
};
