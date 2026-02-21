/**
 * Transaction Service
 * Handles all transaction-related database operations
 */

import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Transaction {
    id?: number;
    senderId: number | string;
    recipientId: number | string;
    amount: number;
    type: 'income' | 'expense';
    title: string;
    note: string;
    status?: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentMethod?: string;
    transactionId?: string;
    createdAt?: Date;
}

export interface TransactionResult {
    success: boolean;
    transactionId?: string;
    message: string;
    data?: any;
}

/**
 * Create a new transaction
 */
export async function createTransaction(transaction: Transaction): Promise<TransactionResult> {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [result] = await connection.execute<ResultSetHeader>(
            `INSERT INTO transactions 
            (senderId, recipientId, amount, type, title, note, status, paymentMethod, transactionId) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                transaction.senderId,
                transaction.recipientId,
                transaction.amount,
                transaction.type,
                transaction.title,
                transaction.note,
                transaction.status || 'completed',
                transaction.paymentMethod || 'unknown',
                transaction.transactionId || `TXN${Date.now()}`,
            ]
        );

        await connection.commit();

        return {
            success: true,
            transactionId: transaction.transactionId,
            message: 'Transaction created successfully',
            data: { id: result.insertId },
        };
    } catch (error) {
        await connection.rollback();
        console.error('Create transaction error:', error);
        return {
            success: false,
            message: 'Failed to create transaction',
        };
    } finally {
        connection.release();
    }
}

/**
 * Get transaction by ID
 */
export async function getTransactionById(transactionId: string): Promise<Transaction | null> {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM transactions WHERE transactionId = ?',
            [transactionId]
        );

        return rows.length > 0 ? (rows[0] as Transaction) : null;
    } catch (error) {
        console.error('Get transaction error:', error);
        return null;
    }
}

/**
 * Get user transactions
 */
export async function getUserTransactions(
    userId: number,
    limit: number = 50,
    offset: number = 0
): Promise<Transaction[]> {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT t.*, s.fullName as senderName, r.fullName as recipientName 
            FROM transactions t
            LEFT JOIN users s ON t.senderId = s.id
            LEFT JOIN users r ON t.recipientId = r.id
            WHERE t.senderId = ? 
            ORDER BY t.createdAt DESC 
            LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        return rows as Transaction[];
    } catch (error) {
        console.error('Get user transactions error:', error);
        return [];
    }
}

/**
 * Update transaction status
 */
export async function updateTransactionStatus(
    transactionId: string,
    status: 'pending' | 'completed' | 'failed' | 'refunded'
): Promise<boolean> {
    try {
        const [result] = await pool.execute<ResultSetHeader>(
            'UPDATE transactions SET status = ? WHERE transactionId = ?',
            [status, transactionId]
        );

        return result.affectedRows > 0;
    } catch (error) {
        console.error('Update transaction status error:', error);
        return false;
    }
}

/**
 * Get transaction statistics
 */
export async function getTransactionStats(userId: number): Promise<any> {
    try {
        const [stats] = await pool.execute<RowDataPacket[]>(
            `SELECT 
                COUNT(*) as totalTransactions,
                SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as totalIncome,
                SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as totalExpense,
                SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END) as netAmount
            FROM transactions 
            WHERE senderId = ?`,
            [userId]
        );

        return stats[0];
    } catch (error) {
        console.error('Get transaction stats error:', error);
        return null;
    }
}

/**
 * Search transactions
 */
export async function searchTransactions(
    userId: number,
    searchTerm: string,
    limit: number = 20
): Promise<Transaction[]> {
    try {
        const searchPattern = `%${searchTerm}%`;
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT * FROM transactions 
            WHERE (senderId = ?) 
            AND (title LIKE ? OR note LIKE ? OR transactionId LIKE ?)
            ORDER BY createdAt DESC 
            LIMIT ?`,
            [userId, searchPattern, searchPattern, searchPattern, limit]
        );

        return rows as Transaction[];
    } catch (error) {
        console.error('Search transactions error:', error);
        return [];
    }
}

/**
 * Clear all transactions for a user
 */
export async function clearUserTransactions(userId: number): Promise<boolean> {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Delete transactions
        await connection.execute(
            'DELETE FROM transactions WHERE senderId = ? OR recipientId = ?',
            [userId, userId]
        );

        // 2. Reset user balance to 0
        await connection.execute(
            'UPDATE users SET balance = 0.00 WHERE id = ?',
            [userId]
        );

        await connection.commit();
        return true;
    } catch (error) {
        await connection.rollback();
        console.error('Clear transactions error:', error);
        return false;
    } finally {
        connection.release();
    }
}

export default {
    createTransaction,
    getTransactionById,
    getUserTransactions,
    updateTransactionStatus,
    getTransactionStats,
    searchTransactions,
    clearUserTransactions,
};
