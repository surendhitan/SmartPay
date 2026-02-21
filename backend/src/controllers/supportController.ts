import { Request, Response } from 'express';
import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// ============================================================================
// FAQ Management
// ============================================================================

export const getFAQs = async (req: Request, res: Response) => {
    try {
        const [faqs] = await pool.query<RowDataPacket[]>('SELECT * FROM faqs ORDER BY category, displayOrder');
        res.json({ success: true, faqs });
    } catch (error) {
        console.error('Error fetching FAQs:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch FAQs' });
    }
};

export const createFAQ = async (req: Request, res: Response) => {
    const { question, answer, category } = req.body;
    try {
        const [result] = await pool.query<ResultSetHeader>(`
            INSERT INTO faqs (question, answer, category) VALUES (?, ?, ?)
        `, [question, answer, category || 'General']);

        res.json({ success: true, message: 'FAQ created', id: result.insertId });
    } catch (error) {
        console.error('Error creating FAQ:', error);
        res.status(500).json({ success: false, message: 'Failed to create FAQ' });
    }
};

export const updateFAQ = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { question, answer, category, isPublished } = req.body;

    try {
        await pool.query(`
            UPDATE faqs SET question = ?, answer = ?, category = ?, isPublished = ?
            WHERE id = ?
        `, [question, answer, category, isPublished, id]);

        res.json({ success: true, message: 'FAQ updated' });
    } catch (error) {
        console.error('Error updating FAQ:', error);
        res.status(500).json({ success: false, message: 'Failed to update FAQ' });
    }
};

export const deleteFAQ = async (req: Request, res: Response) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM faqs WHERE id = ?', [id]);
        res.json({ success: true, message: 'FAQ deleted' });
    } catch (error) {
        console.error('Error deleting FAQ:', error);
        res.status(500).json({ success: false, message: 'Failed to delete FAQ' });
    }
};

// ============================================================================
// Support Ticket Management
// ============================================================================

export const getAllTickets = async (req: Request, res: Response) => {
    try {
        const [tickets] = await pool.query<RowDataPacket[]>(`
            SELECT t.*, u.fullName as userName 
            FROM support_tickets t
            LEFT JOIN users u ON t.userId = u.id
            ORDER BY t.createdAt DESC
        `);
        res.json({ success: true, tickets });
    } catch (error) {
        console.error('Error fetching tickets:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch tickets' });
    }
};

export const updateTicketStatus = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await pool.query('UPDATE support_tickets SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: 'Ticket status updated' });
    } catch (error) {
        console.error('Error updating ticket status:', error);
        res.status(500).json({ success: false, message: 'Failed to update ticket' });
    }
};

export const getUserTickets = async (req: Request, res: Response) => {
    const { userId } = req.params;
    try {
        const [tickets] = await pool.query<RowDataPacket[]>(`
            SELECT * FROM support_tickets WHERE userId = ? ORDER BY createdAt DESC
        `, [userId]);
        res.json({ success: true, tickets });
    } catch (error) {
        console.error('Error fetching user tickets:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch tickets' });
    }
};

export const createTicket = async (req: Request, res: Response) => {
    const { userId, subject, message, priority } = req.body;
    try {
        // Get user email
        const [users]: any = await pool.query('SELECT email FROM users WHERE id = ?', [userId]);
        const userEmail = users[0]?.email || 'unknown@example.com';

        const [result] = await pool.query<ResultSetHeader>(`
            INSERT INTO support_tickets (userId, userEmail, subject, message, priority)
            VALUES (?, ?, ?, ?, ?)
        `, [userId, userEmail, subject, message, priority || 'medium']);

        res.json({ success: true, message: 'Ticket created', id: result.insertId });
    } catch (error) {
        console.error('Error creating ticket:', error);
        res.status(500).json({ success: false, message: 'Failed to create ticket' });
    }
};
