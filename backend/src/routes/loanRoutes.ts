import express from 'express';
import { applyLoan, getMyLoans } from '../controllers/loanController';

const router = express.Router();

router.post('/apply', applyLoan);
router.get('/my-loans', getMyLoans);

export default router;
