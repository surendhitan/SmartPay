import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/db';

/**
 * Check if user has an existing TPIN
 */
export const checkTPIN = async (req: Request, res: Response) => {
    try {
        const { userId } = req.params;

        const [rows]: any = await pool.query(
            'SELECT tpin FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const hasTpin = rows[0].tpin !== null && rows[0].tpin !== '';

        res.json({ hasTpin });
    } catch (error) {
        console.error('Error checking TPIN:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/**
 * Set or update user TPIN
 */
export const setTPIN = async (req: Request, res: Response) => {
    try {
        const { userId, tpin } = req.body;

        // Validate TPIN format
        if (!tpin || !/^\d{4}$/.test(tpin)) {
            return res.status(400).json({ message: 'TPIN must be a 4-digit number' });
        }

        // Hash the TPIN
        const hashedTpin = await bcrypt.hash(tpin, 10);

        // Update user's TPIN
        await pool.query(
            'UPDATE users SET tpin = ? WHERE id = ?',
            [hashedTpin, userId]
        );

        res.json({
            message: 'TPIN set successfully',
            success: true
        });
    } catch (error) {
        console.error('Error setting TPIN:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

/**
 * Verify TPIN for transaction
 */
export const verifyTPIN = async (req: Request, res: Response) => {
    try {
        const { userId, tpin } = req.body;

        // Validate input
        if (!userId || !tpin) {
            return res.status(400).json({
                message: 'User ID and TPIN are required',
                verified: false
            });
        }

        // Get user's TPIN from database
        const [rows]: any = await pool.query(
            'SELECT tpin FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                message: 'User not found',
                verified: false
            });
        }

        const user = rows[0];

        // Check if TPIN is set
        if (!user.tpin) {
            return res.status(400).json({
                message: 'TPIN not set. Please set up your TPIN first.',
                verified: false
            });
        }

        // Verify TPIN
        const isValid = await bcrypt.compare(tpin, user.tpin);

        if (!isValid) {
            return res.status(401).json({
                message: 'Invalid TPIN',
                verified: false
            });
        }

        res.json({
            message: 'TPIN verified successfully',
            verified: true
        });
    } catch (error) {
        console.error('Error verifying TPIN:', error);
        res.status(500).json({
            message: 'Server error',
            verified: false
        });
    }
};

/**
 * Change existing TPIN
 */
export const changeTPIN = async (req: Request, res: Response) => {
    try {
        const { userId, oldTpin, newTpin } = req.body;

        // Validate input
        if (!userId || !oldTpin || !newTpin) {
            return res.status(400).json({
                message: 'User ID, old TPIN, and new TPIN are required'
            });
        }

        // Validate new TPIN format
        if (!/^\d{4}$/.test(newTpin)) {
            return res.status(400).json({
                message: 'New TPIN must be a 4-digit number'
            });
        }

        // Get user's current TPIN
        const [rows]: any = await pool.query(
            'SELECT tpin FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = rows[0];

        // Verify old TPIN
        if (!user.tpin) {
            return res.status(400).json({
                message: 'No TPIN set. Please set up your TPIN first.'
            });
        }

        const isValid = await bcrypt.compare(oldTpin, user.tpin);

        if (!isValid) {
            return res.status(401).json({ message: 'Invalid old TPIN' });
        }

        // Hash new TPIN
        const hashedNewTpin = await bcrypt.hash(newTpin, 10);

        // Update TPIN
        await pool.query(
            'UPDATE users SET tpin = ? WHERE id = ?',
            [hashedNewTpin, userId]
        );

        res.json({
            message: 'TPIN changed successfully',
            success: true
        });
    } catch (error) {
        console.error('Error changing TPIN:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
