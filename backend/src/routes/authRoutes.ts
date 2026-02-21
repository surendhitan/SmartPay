import { Router } from 'express';
import { registerUser, loginUser, loginAdmin, getUserProfile, setTPIN, verifyTPIN } from '../controllers/authController';

const router = Router();

// User Authentication
router.post('/register', registerUser);
router.post('/login', loginUser);

// Admin Authentication (Built-in accounts only)
router.post('/admin/login', loginAdmin);

// User Profile
router.get('/user/:userId', getUserProfile);

// Transaction PIN (TPIN)
router.post('/set-tpin', setTPIN);
router.post('/verify-tpin', verifyTPIN);

export default router;
