-- ============================================================================
-- SmartPay Database Initialization Script
-- Run this directly in MySQL to create the database and tables
-- ============================================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS smartpay_db;
USE smartpay_db;

-- Drop existing tables if they exist (clean start)
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS user_contacts;
DROP TABLE IF EXISTS payment_methods;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS system_settings;
DROP TABLE IF EXISTS admins;
DROP TABLE IF EXISTS users;

-- ============================================================================
-- USERS TABLE
-- ============================================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phoneNumber VARCHAR(20) UNIQUE,
    password VARCHAR(255) NOT NULL,
    vpa VARCHAR(255) UNIQUE NOT NULL COMMENT 'Virtual Payment Address (UPI ID)',
    balance DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    profilePicture VARCHAR(500),
    kycStatus ENUM('pending', 'submitted', 'verified', 'rejected') DEFAULT 'pending',
    isActive BOOLEAN DEFAULT TRUE,
    isEmailVerified BOOLEAN DEFAULT FALSE,
    isPhoneVerified BOOLEAN DEFAULT FALSE,
    lastLoginAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_vpa (vpa),
    INDEX idx_phoneNumber (phoneNumber)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ADMINS TABLE
-- ============================================================================
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'support', 'finance') DEFAULT 'admin',
    isActive BOOLEAN DEFAULT TRUE,
    lastLoginAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TRANSACTIONS TABLE
-- ============================================================================
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transactionId VARCHAR(100) UNIQUE NOT NULL,
    senderId INT NOT NULL,
    recipientId INT,
    recipientVpa VARCHAR(255),
    amount DECIMAL(15, 2) NOT NULL,
    fee DECIMAL(15, 2) DEFAULT 0.00,
    totalAmount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    type ENUM('p2p', 'load_money', 'bill_payment', 'merchant', 'withdrawal') NOT NULL,
    category ENUM('income', 'expense', 'transfer') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
    paymentMethod VARCHAR(50) NOT NULL,
    paymentProvider VARCHAR(50),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    note TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completedAt TIMESTAMP NULL,
    
    INDEX idx_transactionId (transactionId),
    INDEX idx_senderId (senderId),
    INDEX idx_recipientId (recipientId),
    INDEX idx_status (status),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PAYMENT METHODS TABLE
-- ============================================================================
CREATE TABLE payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    type ENUM('upi', 'card', 'bank_account') NOT NULL,
    upiId VARCHAR(255),
    cardLast4 VARCHAR(4),
    cardBrand VARCHAR(50),
    cardType ENUM('debit', 'credit', 'prepaid'),
    cardHolderName VARCHAR(255),
    isDefault BOOLEAN DEFAULT FALSE,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- USER CONTACTS TABLE
-- ============================================================================
CREATE TABLE user_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    contactUserId INT,
    contactName VARCHAR(255) NOT NULL,
    contactVpa VARCHAR(255),
    contactPhone VARCHAR(20),
    isFavorite BOOLEAN DEFAULT FALSE,
    lastTransactionAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    type ENUM('transaction', 'security', 'promotional', 'system') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    isRead BOOLEAN DEFAULT FALSE,
    readAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId),
    INDEX idx_isRead (isRead)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SYSTEM SETTINGS TABLE
-- ============================================================================
CREATE TABLE system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    settingKey VARCHAR(100) UNIQUE NOT NULL,
    settingValue TEXT,
    description TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_settingKey (settingKey)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED SYSTEM SETTINGS
-- ============================================================================
INSERT INTO system_settings (settingKey, settingValue, description) VALUES
('app_name', 'SmartPay', 'Application name'),
('app_version', '2.0.0', 'Current version'),
('max_transaction_amount', '100000', 'Max transaction in INR'),
('min_transaction_amount', '1', 'Min transaction in INR'),
('support_email', 'support@smartpay.com', 'Support email'),
('support_phone', '+91-1800-123-4567', 'Support phone');

-- ============================================================================
-- SEED ADMIN ACCOUNTS (BUILT-IN)
-- ============================================================================
-- Note: Password is 'admin123' hashed with bcrypt
-- You'll need to run the seed script to insert hashed passwords
-- Or manually insert after running: npm run db:seed-admins

SELECT 'Database initialized successfully!' AS Status;
SELECT 'Run: npm run db:seed-admins to create admin accounts' AS NextStep;
