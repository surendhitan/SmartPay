import { Router } from 'express';
import { getAdminStats, getAllUsers, getAllTransactions, searchUsers, updateAdminProfile, changeAdminPassword, verifyPassword, getSecuritySettings, updateSecuritySetting, getDatabaseStats, optimizeDatabase, getAnalytics, getSystemConfig, updateSystemConfig } from '../controllers/adminController';

const router = Router();

// Admin Dashboard Stats
router.get('/stats', getAdminStats);

// User Management
router.get('/users', getAllUsers);
router.get('/users/search', searchUsers);

// Transaction Management
router.get('/transactions', getAllTransactions);

// Profile Management
router.put('/profile/:adminId', updateAdminProfile);
router.put('/change-password/:adminId', changeAdminPassword);
router.post('/verify-password', verifyPassword);

// Security Settings
router.get('/security-settings/:adminId', getSecuritySettings);
router.put('/security-settings/:adminId', updateSecuritySetting);

// Database Management
router.get('/database-stats', getDatabaseStats);
router.post('/optimize-database', optimizeDatabase);

// Analytics & Reports
router.get('/analytics', getAnalytics);

// System Configuration
router.get('/system-config', getSystemConfig);
router.put('/system-config', updateSystemConfig);

// Notification Management
import { getNotifications, sendNotification, getNotificationSettings, updateNotificationSettings } from '../controllers/notificationController';
router.get('/notifications', getNotifications);
router.post('/send-notification', sendNotification);
router.get('/notification-settings', getNotificationSettings);
router.put('/notification-settings', updateNotificationSettings);

// Support Management
import { getFAQs, createFAQ, updateFAQ, deleteFAQ, getAllTickets, updateTicketStatus } from '../controllers/supportController';
router.get('/faqs', getFAQs);
router.post('/faqs', createFAQ);
router.put('/faqs/:id', updateFAQ);
router.delete('/faqs/:id', deleteFAQ);
router.get('/support-tickets', getAllTickets);
router.put('/support-tickets/:id/status', updateTicketStatus);

export default router;
