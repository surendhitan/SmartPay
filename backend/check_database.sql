-- Quick Database Check Script
-- Copy and paste this into phpMyAdmin or MySQL Workbench

USE smartpay_db;

-- Show all tables
SHOW TABLES;

-- Count records in each table
SELECT 'Users' as TableName, COUNT(*) as RecordCount FROM users
UNION ALL
SELECT 'Admins', COUNT(*) FROM admins
UNION ALL
SELECT 'Transactions', COUNT(*) FROM transactions
UNION ALL
SELECT 'Payment Methods', COUNT(*) FROM payment_methods
UNION ALL
SELECT 'User Contacts', COUNT(*) FROM user_contacts
UNION ALL
SELECT 'Notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'System Settings', COUNT(*) FROM system_settings;

-- Show admin accounts
SELECT id, fullName, email, role, isActive, createdAt 
FROM admins 
ORDER BY id;

-- Show users
SELECT id, fullName, email, vpa, balance, kycStatus, isActive, createdAt 
FROM users 
ORDER BY id;

-- Show recent transactions
SELECT id, transactionId, senderId, amount, type, status, paymentMethod, title, createdAt 
FROM transactions 
ORDER BY createdAt DESC 
LIMIT 10;
