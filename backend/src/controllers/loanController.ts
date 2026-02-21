import { Request, Response } from 'express';
import pool from '../config/db';

export const applyLoan = async (req: Request, res: Response) => {
    try {
        const { userId, loanType, amount, tenureMonths } = req.body;

        // Basic validation
        if (!userId || !loanType || !amount || !tenureMonths) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        // Determine interest rate based on loan type (Mock logic)
        let interestRate = 12.0; // Default Personal
        switch (loanType) {
            case 'home': interestRate = 8.5; break;
            case 'car': interestRate = 9.0; break;
            case 'gold': interestRate = 10.0; break;
            case 'education': interestRate = 11.0; break;
            case 'personal': interestRate = 13.5; break;
        }

        const [result]: any = await pool.query(
            `INSERT INTO loans (userId, loanType, amount, interestRate, tenureMonths, status) 
             VALUES (?, ?, ?, ?, ?, 'pending')`,
            [userId, loanType, amount, interestRate, tenureMonths]
        );

        res.status(201).json({
            success: true,
            message: 'Loan application submitted successfully',
            loanId: result.insertId
        });

    } catch (error) {
        console.error('Error applying for loan:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};

export const getMyLoans = async (req: Request, res: Response) => {
    try {
        const userId = req.query.userId || (req as any).user?.id; // Support query or auth middleware

        if (!userId) {
            return res.status(400).json({ success: false, message: 'User ID is required' });
        }

        const [loans]: any = await pool.query(
            `SELECT * FROM loans WHERE userId = ? ORDER BY createdAt DESC`,
            [userId]
        );

        res.status(200).json({
            success: true,
            loans
        });

    } catch (error) {
        console.error('Error fetching loans:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
};
