import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/db';
import { RowDataPacket } from 'mysql2';
import smsService from '../services/smsService';
import BlockchainService from '../services/BlockchainService';
import { generateToken } from '../utils/jwtUtils';

// ============================================================================
// USER REGISTRATION (Dynamic - Form Based)
// ============================================================================
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { fullName, email, phoneNumber, password, vpa } = req.body;

        // Validation
        if (!fullName || !email || !password || !vpa) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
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

        // VPA validation (UPI ID format)
        const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
        if (!vpaRegex.test(vpa)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid UPI ID format (e.g., username@paytm)'
            });
        }

        // Check if user already exists
        const [existingUsers]: any = await pool.execute(
            'SELECT id FROM users WHERE email = ? OR vpa = ?',
            [email, vpa]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or UPI ID already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const [result]: any = await pool.execute(
            `INSERT INTO users (fullName, email, phoneNumber, password, vpa, balance, isEmailVerified) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [fullName, email, phoneNumber || null, hashedPassword, vpa, 1000.00, false] // Initial balance ₹1000
        );

        const userId = result.insertId;

        // Get created user
        const [users]: any = await pool.execute(
            'SELECT id, fullName, email, phoneNumber, vpa, balance, kycStatus, createdAt FROM users WHERE id = ?',
            [userId]
        );

        const user = users[0];

        res.status(201).json({
            success: true,
            message: 'Registration successful! Welcome to SmartPay',
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                vpa: user.vpa,
                balance: parseFloat(user.balance),
                kycStatus: user.kycStatus,
                createdAt: user.createdAt
            }
        });

    } catch (error: any) {
        console.error('Registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Registration failed',
            error: error.message
        });
    }
};

// ============================================================================
// USER LOGIN
// ============================================================================
export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user by Email, Phone, or VPA
        const [users]: any = await pool.execute(
            'SELECT * FROM users WHERE (email = ? OR phoneNumber = ? OR vpa = ?) AND isActive = true',
            [email, email, email] // Use the same input 'email' for all fields
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        const user = users[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }

        // Update last login and clear rewards
        await pool.execute(
            'UPDATE users SET lastLoginAt = CURRENT_TIMESTAMP, totalRewards = 0.00 WHERE id = ?',
            [user.id]
        );

        // Add to Blockchain - Enhanced account-based logging
        let blockchainHash = null;
        let blockchainVerified = false;
        try {
            const blockchainRecord = await BlockchainService.addBlock({
                userId: user.id,
                userEmail: user.email,
                userName: user.fullName,
                role: 'user',
                action: 'LOGIN',
                timestamp: Date.now(),
                details: `User account login verified - Account Status: Active, Email Verified: ${user.isEmailVerified}, KYC: ${user.kycStatus}`,
                accountStatus: user.isActive ? 'Active' : 'Inactive',
                ipAddress: req.ip || req.connection?.remoteAddress || 'Unknown',
                deviceInfo: req.get('user-agent') || 'Unknown'
            });
            blockchainHash = blockchainRecord.hash;
            blockchainVerified = true;
            console.log(`🔐 User Account Login Recorded on Blockchain`);
            console.log(`   User ID: ${user.id}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Block Hash: ${blockchainHash.substring(0, 16)}...`);
        } catch (bcError) {
            console.error('Blockchain logging failed:', bcError);
            // Don't fail login if blockchain logging fails, just log error
        }

        // Generate JWT token with 30-day expiration
        const token = generateToken({
            userId: user.id,
            email: user.email,
            role: 'user'
        });

        // Return user data (excluding password) with token
        res.json({
            success: true,
            message: 'Login successful',
            token: token, // JWT token for authentication
            blockchainVerified: blockchainVerified, // Signal to frontend
            blockchainHash: blockchainHash, // Return hash for verification
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                vpa: user.vpa,
                balance: parseFloat(user.balance),
                profilePicture: user.profilePicture,
                totalRewards: 0, // Rewards cleared on login
                kycStatus: user.kycStatus,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
                hasTpin: !!user.tpin // Return TPIN status so frontend can prompt setup if needed
            },
            role: 'user'
        });

    } catch (error: any) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Login failed',
            error: error.message
        });
    }
};

// ============================================================================
// ADMIN LOGIN (Built-in Accounts Only)
// ============================================================================
export const loginAdmin = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find admin
        const [admins]: any = await pool.execute(
            'SELECT * FROM admins WHERE email = ? AND isActive = true',
            [email]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }

        const admin = admins[0];

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, admin.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }

        // Update last login
        await pool.execute(
            'UPDATE admins SET lastLoginAt = CURRENT_TIMESTAMP WHERE id = ?',
            [admin.id]
        );

        // Add to Blockchain - Enhanced account-based logging for admin
        let blockchainHash = null;
        let blockchainVerified = false;
        try {
            const blockchainRecord = await BlockchainService.addBlock({
                userId: admin.id,
                userEmail: admin.email,
                userName: admin.fullName,
                role: 'admin',
                action: 'LOGIN',
                timestamp: Date.now(),
                details: `Admin account login verified - Role: ${admin.role}, Status: ${admin.isActive ? 'Active' : 'Inactive'}`,
                accountStatus: admin.isActive ? 'Active' : 'Inactive',
                ipAddress: req.ip || req.connection?.remoteAddress || 'Unknown',
                deviceInfo: req.get('user-agent') || 'Unknown'
            });
            blockchainHash = blockchainRecord.hash;
            blockchainVerified = true;
            console.log(`🔐 Admin Account Login Recorded on Blockchain`);
            console.log(`   Admin ID: ${admin.id}`);
            console.log(`   Email: ${admin.email}`);
            console.log(`   Role: ${admin.role}`);
            console.log(`   Block Hash: ${blockchainHash.substring(0, 16)}...`);
        } catch (bcError) {
            console.error('Blockchain logging failed:', bcError);
        }

        // Generate JWT token with 30-day expiration
        const token = generateToken({
            userId: admin.id,
            email: admin.email,
            role: 'admin'
        });

        res.json({
            success: true,
            message: 'Admin login successful',
            token: token, // JWT token for authentication
            blockchainVerified: blockchainVerified,
            blockchainHash: blockchainHash,
            admin: {
                id: admin.id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            },
            role: 'admin'
        });

    } catch (error: any) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Admin login failed',
            error: error.message
        });
    }
};

// ============================================================================
// GET USER PROFILE
// ============================================================================
export const getUserProfile = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        const [users]: any = await pool.execute(
            'SELECT id, fullName, email, phoneNumber, vpa, balance, profilePicture, kycStatus, isEmailVerified, isPhoneVerified, createdAt FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = users[0];

        res.json({
            success: true,
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                vpa: user.vpa,
                balance: parseFloat(user.balance),
                profilePicture: user.profilePicture,
                kycStatus: user.kycStatus,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified,
                createdAt: user.createdAt
            }
        });

    } catch (error: any) {
        console.error('Get profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get user profile',
            error: error.message
        });
    }
};

// ============================================================================
// UPDATE USER PROFILE
// ============================================================================
export const updateUserProfile = async (req: Request, res: Response) => {
    try {
        const { userId, fullName, email, phoneNumber } = req.body;

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        // Check if email/phone is used by another user if they are changing it
        if (email) {
            const [existing]: any = await pool.execute(
                'SELECT id FROM users WHERE email = ? AND id != ?',
                [email, userId]
            );
            if (existing.length > 0) {
                return res.status(400).json({ success: false, message: 'Email already used by another user' });
            }
        }

        if (phoneNumber) {
            const [existing]: any = await pool.execute(
                'SELECT id FROM users WHERE phoneNumber = ? AND id != ?',
                [phoneNumber, userId]
            );
            if (existing.length > 0) {
                return res.status(400).json({ success: false, message: 'Phone number already used by another user' });
            }
        }

        await pool.execute(
            'UPDATE users SET fullName = ?, email = ?, phoneNumber = ?, profilePicture = ? WHERE id = ?',
            [fullName, email, phoneNumber || null, req.body.profilePicture || null, userId]
        );

        res.json({
            success: true,
            message: 'Profile updated successfully'
        });

    } catch (error: any) {
        console.error('Update profile error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update profile',
            error: error.message
        });
    }
};

// ============================================================================
// CHANGE USER PASSWORD
// ============================================================================
export const changeUserPassword = async (req: Request, res: Response) => {
    try {
        const { userId, oldPassword, newPassword } = req.body;

        if (!userId || !oldPassword || !newPassword) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
        }

        const [users]: any = await pool.execute('SELECT password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(oldPassword, users[0].password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Incorrect current password' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

        res.json({ success: true, message: 'Password changed successfully' });

    } catch (error: any) {
        console.error('Change password error:', error);
        res.status(500).json({ success: false, message: 'Failed to change password' });
    }
};

// ============================================================================
// SEND OTP (Login/Verification)
// ============================================================================
export const sendOtp = async (req: Request, res: Response) => {
    try {
        const { phoneNumber } = req.body;
        if (!phoneNumber) return res.status(400).json({ success: false, message: 'Phone number is required' });

        // Check if user exists
        const [users]: any = await pool.execute('SELECT * FROM users WHERE phoneNumber = ?', [phoneNumber]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found with this phone number' });
        }

        const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4 digit OTP
        const expiresAt = new Date(Date.now() + 10 * 60000); // 10 minutes from now



        await pool.execute('UPDATE users SET otpCode = ?, otpExpiresAt = ? WHERE phoneNumber = ?', [otp, expiresAt, phoneNumber]);

        // Send OTP via SMS Service (Twilio / MSG91 / Console)
        await smsService.sendOTP(phoneNumber, otp);

        res.json({ success: true, message: 'OTP sent successfully', debugOtp: otp }); // returning OTP for demo/testing
    } catch (error: any) {
        console.error('Send OTP error:', error);
        res.status(500).json({ success: false, message: 'Failed to send OTP', error: error.message });
    }
};

// ============================================================================
// VERIFY OTP (Login)
// ============================================================================
export const verifyOtp = async (req: Request, res: Response) => {
    try {
        const { phoneNumber, otp } = req.body;
        if (!phoneNumber || !otp) return res.status(400).json({ success: false, message: 'Phone number and OTP are required' });

        const [users]: any = await pool.execute('SELECT * FROM users WHERE phoneNumber = ?', [phoneNumber]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const user = users[0];

        if (user.otpCode !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        if (new Date() > new Date(user.otpExpiresAt)) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        // Clear OTP and Rewards
        await pool.execute('UPDATE users SET otpCode = NULL, otpExpiresAt = NULL, lastLoginAt = CURRENT_TIMESTAMP, totalRewards = 0.00 WHERE id = ?', [user.id]);

        // Add to Blockchain
        try {
            await BlockchainService.addBlock({
                userId: user.id,
                userEmail: user.email,
                role: 'user',
                action: 'LOGIN_OTP',
                timestamp: Date.now(),
                details: 'User logged in via OTP successfully'
            });
        } catch (bcError) {
            console.error('Blockchain logging failed:', bcError);
        }

        res.json({
            success: true,
            message: 'Login successful',
            blockchainVerified: true, // Signal to frontend
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                phoneNumber: user.phoneNumber,
                vpa: user.vpa,
                balance: parseFloat(user.balance),
                profilePicture: user.profilePicture,
                totalRewards: 0, // Rewards cleared on login
                kycStatus: user.kycStatus,
                isEmailVerified: user.isEmailVerified,
                isPhoneVerified: user.isPhoneVerified
            },
            role: 'user'
        });

    } catch (error: any) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ success: false, message: 'Verification failed', error: error.message });
    }
};

// ============================================================================
// CHECK IF USER HAS TPIN
// ============================================================================
export const checkTPIN = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: 'User ID is required'
            });
        }

        // Get user's TPIN status
        const [users]: any = await pool.execute(
            'SELECT tpin FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = users[0];

        res.json({
            success: true,
            hasTpin: !!user.tpin
        });

    } catch (error: any) {
        console.error('Check TPIN error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to check TPIN status',
            error: error.message
        });
    }
};

// ============================================================================
// SET TRANSACTION PIN (TPIN)
// ============================================================================
export const setTPIN = async (req: Request, res: Response) => {
    try {
        const { userId, tpin } = req.body;

        if (!userId || !tpin) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Validate TPIN format (4 digits for this implementation)
        const tpinRegex = /^\d{4}$/;
        if (!tpinRegex.test(tpin)) {
            return res.status(400).json({
                success: false,
                message: 'TPIN must be 4 digits'
            });
        }

        // Check if user exists
        const [users]: any = await pool.execute(
            'SELECT id FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Hash TPIN
        const hashedTpin = await bcrypt.hash(tpin, 10);

        // Update user's TPIN
        await pool.execute(
            'UPDATE users SET tpin = ? WHERE id = ?',
            [hashedTpin, userId]
        );

        res.json({
            success: true,
            message: 'Transaction PIN set successfully'
        });

    } catch (error: any) {
        console.error('Set TPIN error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to set Transaction PIN',
            error: error.message
        });
    }
};

// ============================================================================
// VERIFY TRANSACTION PIN (TPIN)
// ============================================================================
export const verifyTPIN = async (req: Request, res: Response) => {
    try {
        const { userId, tpin } = req.body;

        if (!userId || !tpin) {
            return res.status(400).json({
                success: false,
                message: 'Please provide user ID and TPIN'
            });
        }

        // Get user's TPIN
        const [users]: any = await pool.execute(
            'SELECT tpin FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = users[0];

        if (!user.tpin) {
            return res.status(400).json({
                success: false,
                message: 'TPIN not set. Please set your Transaction PIN first.'
            });
        }

        // Verify TPIN
        const isTPINValid = await bcrypt.compare(tpin, user.tpin);
        if (!isTPINValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Transaction PIN'
            });
        }

        res.json({
            success: true,
            message: 'Transaction PIN verified successfully'
        });

    } catch (error: any) {
        console.error('Verify TPIN error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to verify Transaction PIN',
            error: error.message
        });
    }
};

export default {
    registerUser,
    loginUser,
    loginAdmin,
    getUserProfile,
    updateUserProfile,
    changeUserPassword,
    sendOtp,
    verifyOtp,
    checkTPIN,
    setTPIN,
    verifyTPIN
};
