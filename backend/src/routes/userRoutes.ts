import { Router } from 'express';
import { getFAQs, getUserTickets, createTicket } from '../controllers/supportController';
import { getUserProfile, updateUserProfile, changeUserPassword, checkTPIN, setTPIN, verifyTPIN } from '../controllers/authController';
import { getUnreadNotificationsCount, getUserNotifications } from '../controllers/notificationController';

const router = Router();

// User Profile
router.get('/profile/:userId', getUserProfile);
router.put('/profile', updateUserProfile);
router.put('/change-password', changeUserPassword);

// TPIN Management
router.get('/tpin/check/:userId', checkTPIN);
router.post('/tpin/set', setTPIN);
router.post('/tpin/verify', verifyTPIN);

// Support
router.get('/faqs', getFAQs);
router.get('/tickets/:userId', getUserTickets);
router.post('/tickets', createTicket);

// Notifications
router.get('/notifications/unread', getUnreadNotificationsCount);
router.get('/notifications', getUserNotifications);

export default router;