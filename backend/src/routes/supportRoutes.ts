import { Router } from 'express';
import pool from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

const router = Router();

// ============================================================================
// GET ALL FAQS (Published only for users)
// ============================================================================
router.get('/faqs', async (req, res) => {
    try {
        const [faqs] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM faqs WHERE isPublished = true ORDER BY createdAt DESC'
        );

        res.json({
            success: true,
            faqs
        });
    } catch (error: any) {
        console.error('Error fetching FAQs:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch FAQs',
            error: error.message
        });
    }
});

// ============================================================================
// GET USER TICKETS
// ============================================================================
router.get('/tickets/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        const [tickets] = await pool.execute<RowDataPacket[]>(
            `SELECT * FROM support_tickets 
             WHERE userId = ? 
             ORDER BY createdAt DESC`,
            [userId]
        );

        res.json({
            success: true,
            tickets
        });
    } catch (error: any) {
        console.error('Error fetching tickets:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tickets',
            error: error.message
        });
    }
});

// ============================================================================
// CREATE SUPPORT TICKET
// ============================================================================
router.post('/tickets', async (req, res) => {
    try {
        const { userId, subject, message, transactionId, issueType, priority } = req.body;

        // Validation
        if (!userId || !subject || !message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide userId, subject, and message'
            });
        }

        // Validate issue type
        const validIssueTypes = ['general', 'transaction', 'payment', 'account', 'technical', 'refund', 'security', 'suggestion', 'other'];
        const validatedIssueType = validIssueTypes.includes(issueType) ? issueType : 'general';

        // Validate priority
        const validPriorities = ['low', 'medium', 'high', 'urgent'];
        const validatedPriority = validPriorities.includes(priority) ? priority : 'medium';

        // Insert ticket
        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO support_tickets 
             (userId, subject, message, transactionId, issueType, priority, status, createdAt) 
             VALUES (?, ?, ?, ?, ?, ?, 'open', NOW())`,
            [userId, subject, message, transactionId || null, validatedIssueType, validatedPriority]
        );

        res.status(201).json({
            success: true,
            message: 'Support ticket created successfully',
            ticketId: result.insertId
        });
    } catch (error: any) {
        console.error('Error creating ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create ticket',
            error: error.message
        });
    }
});

// ============================================================================
// GET SINGLE TICKET
// ============================================================================
router.get('/tickets/detail/:ticketId', async (req, res) => {
    try {
        const { ticketId } = req.params;

        const [tickets] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM support_tickets WHERE id = ?',
            [ticketId]
        );

        if (tickets.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Ticket not found'
            });
        }

        res.json({
            success: true,
            ticket: tickets[0]
        });
    } catch (error: any) {
        console.error('Error fetching ticket:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch ticket',
            error: error.message
        });
    }
});

export default router;
