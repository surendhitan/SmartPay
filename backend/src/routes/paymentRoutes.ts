import { Router } from 'express';
import {
    processPayment,
    getContacts,
    loadMoney,
    processCardPayment,
    getTransactionHistory,
    getTransaction,
    generateQrCode,
    clearTransactions,
    createRazorpayOrder,
    verifyRazorpayPayment
} from '../controllers/paymentController';

const router = Router();

// P2P Payment
router.post('/process', processPayment);

// Load Money
router.post('/load', loadMoney);

// Card Payment
router.post('/card', processCardPayment);

// Get Contacts
router.get('/contacts', getContacts);

// Transaction History
router.get('/transactions', getTransactionHistory);

// Get Single Transaction
router.get('/transaction/:transactionId', getTransaction);

// Generate QR Code
router.post('/qr/generate', generateQrCode);

// Clear Transactions
router.delete('/transactions/clear', clearTransactions);

// Razorpay Routes
router.post('/razorpay/create-order', createRazorpayOrder);
router.post('/razorpay/verify', verifyRazorpayPayment);

// Get Wallet Balance
router.get('/balance/:userId', require('../controllers/paymentController').getWalletBalance);

// Check Payment Status
router.get('/status/:transactionId', require('../controllers/paymentController').checkPaymentStatus);

export default router;
