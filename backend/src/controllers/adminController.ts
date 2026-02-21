import { Request, Response } from 'express';
import pool from '../config/db';
import { RowDataPacket } from 'mysql2';

// ============================================================================
// GET ADMIN DASHBOARD STATS
// ============================================================================
export const getAdminStats = async (req: Request, res: Response) => {
    try {
        console.log('📊 Fetching admin dashboard stats...');

        // 1. Get total users count
        const [userCountRows]: any = await pool.execute(
            'SELECT COUNT(*) as total, SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) as active FROM users'
        );
        const { total: totalUsers, active: activeUsers } = userCountRows[0];

        // 2. Get total transactions count
        const [txCountRows]: any = await pool.execute(
            'SELECT COUNT(*) as total FROM transactions'
        );
        const totalTransactions = txCountRows[0].total;

        // 3. Get today's transactions count
        const [todayTxRows]: any = await pool.execute(
            'SELECT COUNT(*) as count FROM transactions WHERE DATE(createdAt) = CURDATE()'
        );
        const todayTransactions = todayTxRows[0].count;

        // 4. Get total volume (sum of all transaction amounts)
        const [volumeRows]: any = await pool.execute(
            'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE status = "completed"'
        );
        const totalVolume = parseFloat(volumeRows[0].total);

        // 5. Get today's volume
        const [todayVolumeRows]: any = await pool.execute(
            'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE DATE(createdAt) = CURDATE() AND status = "completed"'
        );
        const todayVolume = parseFloat(todayVolumeRows[0].total);

        // 6. Calculate growth (compare this month vs last month)
        const [thisMonthRows]: any = await pool.execute(
            'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE MONTH(createdAt) = MONTH(CURDATE()) AND YEAR(createdAt) = YEAR(CURDATE()) AND status = "completed"'
        );
        const thisMonthVolume = parseFloat(thisMonthRows[0].total);

        const [lastMonthRows]: any = await pool.execute(
            'SELECT COALESCE(SUM(amount), 0) as total FROM transactions WHERE MONTH(createdAt) = MONTH(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND YEAR(createdAt) = YEAR(DATE_SUB(CURDATE(), INTERVAL 1 MONTH)) AND status = "completed"'
        );
        const lastMonthVolume = parseFloat(lastMonthRows[0].total);

        const growth = lastMonthVolume > 0
            ? ((thisMonthVolume - lastMonthVolume) / lastMonthVolume * 100).toFixed(1)
            : 0;

        // 7. Get recent activity (last 5 transactions)
        const [recentActivity]: any = await pool.execute(`
            SELECT 
                t.id,
                u.fullName as user,
                t.title as action,
                t.amount,
                t.type,
                t.category,
                CASE 
                    WHEN TIMESTAMPDIFF(MINUTE, t.createdAt, NOW()) < 1 THEN 'Just now'
                    WHEN TIMESTAMPDIFF(MINUTE, t.createdAt, NOW()) < 60 THEN CONCAT(TIMESTAMPDIFF(MINUTE, t.createdAt, NOW()), ' mins ago')
                    WHEN TIMESTAMPDIFF(HOUR, t.createdAt, NOW()) < 24 THEN CONCAT(TIMESTAMPDIFF(HOUR, t.createdAt, NOW()), ' hours ago')
                    ELSE CONCAT(TIMESTAMPDIFF(DAY, t.createdAt, NOW()), ' days ago')
                END as time
            FROM transactions t
            JOIN users u ON t.senderId = u.id
            ORDER BY t.createdAt DESC
            LIMIT 5
        `);

        const formattedActivity = recentActivity.map((activity: any) => ({
            id: activity.id,
            user: activity.user,
            action: `${activity.action} ₹${activity.amount.toLocaleString('en-IN')}`,
            time: activity.time,
            type: activity.category // 'income' or 'expense'
        }));

        const stats = {
            totalUsers: parseInt(totalUsers),
            activeUsers: parseInt(activeUsers),
            totalTransactions: parseInt(totalTransactions),
            todayTransactions: parseInt(todayTransactions),
            totalVolume,
            todayVolume,
            growth: parseFloat(growth as string),
            recentActivity: formattedActivity
        };

        console.log('✅ Admin stats fetched successfully:', stats);

        res.json({
            success: true,
            stats
        });

    } catch (error: any) {
        console.error('❌ Error fetching admin stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch admin stats',
            error: error.message
        });
    }
};

// ============================================================================
// GET ALL USERS
// ============================================================================
export const getAllUsers = async (req: Request, res: Response) => {
    try {
        console.log('👥 Fetching all users...');

        const [users]: any = await pool.execute(`
            SELECT 
                id,
                fullName as name,
                email,
                vpa,
                balance,
                kycStatus,
                isActive,
                isEmailVerified,
                isPhoneVerified,
                createdAt,
                lastLoginAt
            FROM users
            ORDER BY createdAt DESC
        `);

        const formattedUsers = users.map((user: any) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            vpa: user.vpa,
            balance: parseFloat(user.balance),
            status: user.isActive ? 'active' : 'inactive',
            kycStatus: user.kycStatus,
            isEmailVerified: user.isEmailVerified,
            isPhoneVerified: user.isPhoneVerified,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt
        }));

        console.log(`✅ Fetched ${formattedUsers.length} users`);

        res.json({
            success: true,
            users: formattedUsers
        });

    } catch (error: any) {
        console.error('❌ Error fetching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch users',
            error: error.message
        });
    }
};

// ============================================================================
// GET ALL TRANSACTIONS
// ============================================================================
export const getAllTransactions = async (req: Request, res: Response) => {
    try {
        console.log('💳 Fetching all transactions...');

        const [transactions]: any = await pool.execute(`
            SELECT 
                t.id,
                t.transactionId,
                u.fullName as user,
                t.title,
                t.amount,
                t.type,
                t.category,
                t.status,
                t.recipientVpa as vpa,
                DATE_FORMAT(t.createdAt, '%Y-%m-%d') as date,
                t.createdAt
            FROM transactions t
            JOIN users u ON t.senderId = u.id
            ORDER BY t.createdAt DESC
        `);

        const formattedTransactions = transactions.map((tx: any) => ({
            id: tx.id,
            transactionId: tx.transactionId,
            user: tx.user,
            title: tx.title,
            amount: parseFloat(tx.amount),
            type: tx.category, // 'income' or 'expense'
            status: tx.status,
            vpa: tx.vpa,
            date: tx.date,
            createdAt: tx.createdAt
        }));

        console.log(`✅ Fetched ${formattedTransactions.length} transactions`);

        res.json({
            success: true,
            transactions: formattedTransactions
        });

    } catch (error: any) {
        console.error('❌ Error fetching transactions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch transactions',
            error: error.message
        });
    }
};

// ============================================================================
// SEARCH USERS
// ============================================================================
export const searchUsers = async (req: Request, res: Response) => {
    try {
        const { query } = req.query;

        if (!query) {
            return res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
        }

        console.log('🔍 Searching users with query:', query);

        const [users]: any = await pool.execute(`
            SELECT 
                id,
                fullName as name,
                email,
                vpa,
                balance,
                kycStatus,
                isActive,
                isEmailVerified,
                isPhoneVerified,
                createdAt
            FROM users
            WHERE 
                fullName LIKE ? OR
                email LIKE ? OR
                vpa LIKE ?
            ORDER BY createdAt DESC
        `, [`%${query}%`, `%${query}%`, `%${query}%`]);

        const formattedUsers = users.map((user: any) => ({
            id: user.id,
            name: user.name,
            email: user.email,
            vpa: user.vpa,
            balance: parseFloat(user.balance),
            status: user.isActive ? 'active' : 'inactive',
            kycStatus: user.kycStatus,
            isEmailVerified: user.isEmailVerified,
            isPhoneVerified: user.isPhoneVerified,
            createdAt: user.createdAt
        }));

        console.log(`✅ Found ${formattedUsers.length} users matching "${query}"`);

        res.json({
            success: true,
            users: formattedUsers
        });

    } catch (error: any) {
        console.error('❌ Error searching users:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to search users',
            error: error.message
        });
    }
};

// ============================================================================
// UPDATE ADMIN PROFILE
// ============================================================================
export const updateAdminProfile = async (req: Request, res: Response) => {
    try {
        const { adminId } = req.params;
        const { fullName, email, profilePicture } = req.body;

        console.log(`📝 Updating admin profile for ID: ${adminId}`);

        // Validation
        if (!fullName || !email) {
            return res.status(400).json({
                success: false,
                message: 'Full name and email are required'
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid email format'
            });
        }

        // Check if email is already used by another admin
        const [existingAdmins]: any = await pool.execute(
            'SELECT id FROM admins WHERE email = ? AND id != ?',
            [email, adminId]
        );

        if (existingAdmins.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Email is already in use by another admin'
            });
        }

        // Update admin profile
        await pool.execute(
            'UPDATE admins SET fullName = ?, email = ?, profilePicture = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [fullName, email, profilePicture || null, adminId]
        );

        // Get updated admin data
        const [admins]: any = await pool.execute(
            'SELECT id, fullName, email, role, profilePicture FROM admins WHERE id = ?',
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        const admin = admins[0];

        console.log('✅ Admin profile updated successfully');

        res.json({
            success: true,
            message: 'Profile updated successfully',
            admin: {
                id: admin.id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role,
                profilePicture: admin.profilePicture
            }
        });

    } catch (error: any) {
        console.error('❌ Error updating admin profile:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
};

// ============================================================================
// CHANGE ADMIN PASSWORD
// ============================================================================
export const changeAdminPassword = async (req: Request, res: Response) => {
    try {
        const { adminId } = req.params;
        const { oldPassword, newPassword } = req.body;

        console.log(`🔐 Changing password for admin ID: ${adminId}`);

        // Validation
        if (!oldPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Old password and new password are required'
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters long'
            });
        }

        if (oldPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from old password'
            });
        }

        // Get admin with current password
        const [admins]: any = await pool.execute(
            'SELECT id, password FROM admins WHERE id = ?',
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        const admin = admins[0];

        // Verify old password
        const bcrypt = require('bcryptjs');
        const isPasswordValid = await bcrypt.compare(oldPassword, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Current password is incorrect'
            });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.execute(
            'UPDATE admins SET password = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?',
            [hashedPassword, adminId]
        );

        console.log('✅ Admin password changed successfully');

        res.json({
            success: true,
            message: 'Password changed successfully'
        });

    } catch (error: any) {
        console.error('❌ Error changing admin password:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to change password',
            error: error.message
        });
    }
};

// ============================================================================
// GET SECURITY SETTINGS
// ============================================================================
export const getSecuritySettings = async (req: Request, res: Response) => {
    try {
        const { adminId } = req.params;

        console.log(`🔒 Getting security settings for admin ID: ${adminId}`);

        // Get or create security settings
        let [settings]: any = await pool.execute(
            'SELECT * FROM admin_security_settings WHERE adminId = ?',
            [adminId]
        );

        if (settings.length === 0) {
            // Create default settings
            await pool.execute(
                'INSERT INTO admin_security_settings (adminId) VALUES (?)',
                [adminId]
            );

            [settings] = await pool.execute(
                'SELECT * FROM admin_security_settings WHERE adminId = ?',
                [adminId]
            );
        }

        const setting = settings[0];

        res.json({
            success: true,
            settings: {
                twoFactorEnabled: setting.twoFactorEnabled,
                loginNotifications: setting.loginNotifications,
                sessionTimeout: setting.sessionTimeout,
                ipWhitelist: setting.ipWhitelist,
                activityLogging: setting.activityLogging
            }
        });

    } catch (error: any) {
        console.error('❌ Error getting security settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get security settings',
            error: error.message
        });
    }
};

// ============================================================================
// UPDATE SECURITY SETTING
// ============================================================================
export const updateSecuritySetting = async (req: Request, res: Response) => {
    try {
        const { adminId } = req.params;
        const { setting, value } = req.body;

        console.log(`🔒 Updating ${setting} to ${value} for admin ID: ${adminId}`);

        // Validate setting name
        const validSettings = ['twoFactorEnabled', 'loginNotifications', 'sessionTimeout', 'ipWhitelist', 'activityLogging'];
        if (!validSettings.includes(setting)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid setting name'
            });
        }

        // Ensure settings exist
        const [existing]: any = await pool.execute(
            'SELECT id FROM admin_security_settings WHERE adminId = ?',
            [adminId]
        );

        if (existing.length === 0) {
            await pool.execute(
                'INSERT INTO admin_security_settings (adminId) VALUES (?)',
                [adminId]
            );
        }

        // Update the setting
        await pool.execute(
            `UPDATE admin_security_settings SET ${setting} = ?, updatedAt = CURRENT_TIMESTAMP WHERE adminId = ?`,
            [value, adminId]
        );

        console.log('✅ Security setting updated successfully');

        res.json({
            success: true,
            message: 'Security setting updated successfully'
        });

    } catch (error: any) {
        console.error('❌ Error updating security setting:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update security setting',
            error: error.message
        });
    }
};

// ============================================================================
// GET DATABASE STATS
// ============================================================================
export const getDatabaseStats = async (req: Request, res: Response) => {
    try {
        console.log('📊 Getting database statistics...');

        // Get table counts
        const [usersCount]: any = await pool.execute('SELECT COUNT(*) as count FROM users');
        const [adminsCount]: any = await pool.execute('SELECT COUNT(*) as count FROM admins');
        const [transactionsCount]: any = await pool.execute('SELECT COUNT(*) as count FROM transactions');
        const [securitySettingsCount]: any = await pool.execute('SELECT COUNT(*) as count FROM admin_security_settings');

        // Get database name
        const [dbInfo]: any = await pool.execute('SELECT DATABASE() as dbName');
        const databaseName = dbInfo[0].dbName;

        // Get table sizes (approximate)
        const [tableSizes]: any = await pool.execute(`
            SELECT 
                table_name,
                ROUND(((data_length + index_length) / 1024), 2) AS size_kb
            FROM information_schema.TABLES
            WHERE table_schema = ?
        `, [databaseName]);

        const tableSizeMap: any = {};
        tableSizes.forEach((row: any) => {
            const sizeKB = parseFloat(row.size_kb);
            if (sizeKB < 1024) {
                tableSizeMap[row.table_name] = `${sizeKB.toFixed(2)} KB`;
            } else {
                tableSizeMap[row.table_name] = `${(sizeKB / 1024).toFixed(2)} MB`;
            }
        });

        // Calculate total size
        const totalSizeKB = tableSizes.reduce((sum: number, row: any) => sum + parseFloat(row.size_kb), 0);
        const databaseSize = totalSizeKB < 1024
            ? `${totalSizeKB.toFixed(2)} KB`
            : `${(totalSizeKB / 1024).toFixed(2)} MB`;

        const totalRecords =
            usersCount[0].count +
            adminsCount[0].count +
            transactionsCount[0].count +
            securitySettingsCount[0].count;

        const stats = {
            databaseName,
            totalTables: 4,
            totalRecords,
            databaseSize,
            tables: {
                users: usersCount[0].count,
                admins: adminsCount[0].count,
                transactions: transactionsCount[0].count,
                security_settings: securitySettingsCount[0].count
            },
            tableSizes: {
                users: tableSizeMap['users'] || '0 KB',
                admins: tableSizeMap['admins'] || '0 KB',
                transactions: tableSizeMap['transactions'] || '0 KB',
                security_settings: tableSizeMap['admin_security_settings'] || '0 KB'
            },
            lastBackup: 'Never',
            lastOptimized: 'Never'
        };

        console.log('✅ Database stats retrieved successfully');

        res.json({
            success: true,
            stats
        });

    } catch (error: any) {
        console.error('❌ Error getting database stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get database stats',
            error: error.message
        });
    }
};

// ============================================================================
// OPTIMIZE DATABASE
// ============================================================================
export const optimizeDatabase = async (req: Request, res: Response) => {
    try {
        console.log('🔧 Optimizing database tables...');

        const tables = ['users', 'admins', 'transactions', 'admin_security_settings'];

        for (const table of tables) {
            await pool.execute(`OPTIMIZE TABLE ${table}`);
            console.log(`✅ Optimized table: ${table}`);
        }

        console.log('✅ Database optimization completed');

        res.json({
            success: true,
            message: 'Database optimized successfully'
        });

    } catch (error: any) {
        console.error('❌ Error optimizing database:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to optimize database',
            error: error.message
        });
    }
};

// ============================================================================
// GET ANALYTICS
// ============================================================================
export const getAnalytics = async (req: Request, res: Response) => {
    try {
        const { period } = req.query; // week, month, year

        console.log(`📊 Getting analytics for period: ${period}`);

        // Calculate date range based on period
        let dateCondition = '';
        if (period === 'week') {
            dateCondition = 'AND t.createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        } else if (period === 'month') {
            dateCondition = 'AND t.createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        } else if (period === 'year') {
            dateCondition = 'AND t.createdAt >= DATE_SUB(NOW(), INTERVAL 365 DAY)';
        }

        // Get total users and growth
        const [totalUsersResult]: any = await pool.execute('SELECT COUNT(*) as count FROM users');
        const totalUsers = totalUsersResult[0].count;

        // Get active users (users with transactions in period)
        const [activeUsersResult]: any = await pool.execute(`
            SELECT COUNT(DISTINCT senderId) as count 
            FROM transactions t
            WHERE 1=1 ${dateCondition}
        `);
        const activeUsers = activeUsersResult[0].count;

        // Get total transactions and revenue
        const [transactionsResult]: any = await pool.execute(`
            SELECT 
                COUNT(*) as totalTransactions,
                COALESCE(SUM(amount), 0) as totalRevenue
            FROM transactions t
            WHERE status = 'completed' ${dateCondition}
        `);
        const { totalTransactions, totalRevenue } = transactionsResult[0];

        // Get transaction categories breakdown
        const [categoriesResult]: any = await pool.execute(`
            SELECT 
                type,
                COUNT(*) as count,
                COALESCE(SUM(amount), 0) as amount
            FROM transactions t
            WHERE status = 'completed' ${dateCondition}
            GROUP BY type
        `);

        const categoryColors: any = {
            'p2p': '#6C63FF',
            'load_money': '#2ECC71',
            'bill_payment': '#F39C12',
            'merchant': '#E74C3C',
            'withdrawal': '#9B59B6'
        };

        const categories = categoriesResult.map((cat: any) => ({
            name: cat.type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
            amount: parseFloat(cat.amount),
            percentage: totalRevenue > 0 ? Math.round((parseFloat(cat.amount) / parseFloat(totalRevenue)) * 100) : 0,
            color: categoryColors[cat.type] || '#888'
        }));

        // Get new customers in period
        const [newCustomersResult]: any = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM users 
            WHERE createdAt >= DATE_SUB(NOW(), INTERVAL ${period === 'week' ? 7 : period === 'month' ? 30 : 365} DAY)
        `);
        const newCustomers = newCustomersResult[0].count;

        // Calculate average transaction
        const avgTransaction = totalTransactions > 0 ? Math.round(parseFloat(totalRevenue) / totalTransactions) : 0;

        // Get top customers
        const [topCustomersResult]: any = await pool.execute(`
            SELECT 
                u.id,
                u.fullName as name,
                u.email,
                COUNT(t.id) as transactions,
                COALESCE(SUM(t.amount), 0) as totalSpent
            FROM users u
            LEFT JOIN transactions t ON u.id = t.senderId AND t.status = 'completed' ${dateCondition}
            GROUP BY u.id, u.fullName, u.email
            HAVING transactions > 0
            ORDER BY totalSpent DESC
            LIMIT 5
        `);

        const topCustomers = topCustomersResult.map((customer: any) => ({
            name: customer.name,
            email: customer.email,
            transactions: customer.transactions,
            totalSpent: parseFloat(customer.totalSpent)
        }));

        // Calculate growth rates (mock for now - would need historical data)
        const userGrowth = 15;
        const transactionGrowth = 23;
        const revenueGrowth = 18;
        const activeUserGrowth = 12;
        const retentionRate = 85;

        const analytics = {
            totalUsers,
            activeUsers,
            totalTransactions,
            totalRevenue: parseFloat(totalRevenue),
            userGrowth,
            transactionGrowth,
            revenueGrowth,
            activeUserGrowth,
            categories,
            newCustomers,
            avgTransaction,
            retentionRate,
            topCustomers
        };

        console.log('✅ Analytics retrieved successfully');

        res.json({
            success: true,
            analytics
        });

    } catch (error: any) {
        console.error('❌ Error getting analytics:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get analytics',
            error: error.message
        });
    }
};

// ============================================================================
// GET SYSTEM CONFIGURATION
// ============================================================================
export const getSystemConfig = async (req: Request, res: Response) => {
    try {
        console.log('⚙️ Getting system configuration...');

        const [configs]: any = await pool.execute('SELECT * FROM system_config');

        const config: any = {};
        configs.forEach((row: any) => {
            let value = row.configValue;

            // Convert based on data type
            if (row.dataType === 'number') {
                value = parseFloat(value);
            } else if (row.dataType === 'boolean') {
                value = value === 'true';
            }

            config[row.configKey] = value;
        });

        console.log('✅ System configuration retrieved');

        res.json({
            success: true,
            config
        });

    } catch (error: any) {
        console.error('❌ Error getting system configuration:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get system configuration',
            error: error.message
        });
    }
};

// ============================================================================
// UPDATE SYSTEM CONFIGURATION
// ============================================================================
export const updateSystemConfig = async (req: Request, res: Response) => {
    try {
        console.log('💾 Updating system configuration...');

        const config = req.body;

        // Update each configuration value
        for (const [key, value] of Object.entries(config)) {
            let stringValue = String(value);
            let dataType = 'string';

            if (typeof value === 'number') {
                dataType = 'number';
            } else if (typeof value === 'boolean') {
                dataType = 'boolean';
            }

            await pool.execute(
                `INSERT INTO system_config (configKey, configValue, dataType) 
                 VALUES (?, ?, ?) 
                 ON DUPLICATE KEY UPDATE configValue = ?, dataType = ?, updatedAt = CURRENT_TIMESTAMP`,
                [key, stringValue, dataType, stringValue, dataType]
            );
        }

        console.log('✅ System configuration updated');

        res.json({
            success: true,
            message: 'System configuration updated successfully'
        });

    } catch (error: any) {
        console.error('❌ Error updating system configuration:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update system configuration',
            error: error.message
        });
    }
};

// ============================================================================
// VERIFY ADMIN PASSWORD (INTERNAL)
// ============================================================================
export const verifyPassword = async (req: Request, res: Response) => {
    try {
        const { adminId, password } = req.body;

        console.log(`🔐 Verifying password for admin ID: ${adminId}`);

        if (!adminId || !password) {
            return res.status(400).json({
                success: false,
                message: 'Admin ID and password are required'
            });
        }

        // Get admin with current password
        const [admins]: any = await pool.execute(
            'SELECT id, password FROM admins WHERE id = ?',
            [adminId]
        );

        if (admins.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Admin not found'
            });
        }

        const admin = admins[0];

        // Verify password
        const bcrypt = require('bcryptjs');
        const isPasswordValid = await bcrypt.compare(password, admin.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Incorrect password'
            });
        }

        console.log('✅ Admin password verified successfully');

        res.json({
            success: true,
            message: 'Password verified'
        });

    } catch (error: any) {
        console.error('❌ Error verifying admin password:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify password',
            error: error.message
        });
    }
};

export default {
    getAdminStats,
    getAllUsers,
    getAllTransactions,
    searchUsers,
    updateAdminProfile,
    changeAdminPassword,
    verifyPassword,
    getSecuritySettings,
    updateSecuritySetting,
    getDatabaseStats,
    optimizeDatabase,
    getAnalytics,
    getSystemConfig,
    updateSystemConfig
};
