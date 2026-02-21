-- Enhanced Database Schema for SmartPay Payment System
-- Run this SQL script to update your database

USE smartpay;

-- Add new columns to transactions table (if they don't exist)
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'completed' AFTER note;

ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS paymentMethod VARCHAR(50) DEFAULT 'unknown' AFTER status;

ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS transactionId VARCHAR(100) UNIQUE AFTER paymentMethod;

-- Create payment_logs table for audit trail
CREATE TABLE IF NOT EXISTS payment_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    transactionId VARCHAR(100),
    action VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    amount DECIMAL(10, 2),
    paymentMethod VARCHAR(50),
    ipAddress VARCHAR(45),
    userAgent TEXT,
    metadata JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_userId (userId),
    INDEX idx_transactionId (transactionId),
    INDEX idx_createdAt (createdAt)
);

-- Create payment_methods table for saved payment methods
CREATE TABLE IF NOT EXISTS payment_methods (
    id INT PRIMARY KEY AUTO_INCREMENT,
    userId INT NOT NULL,
    type ENUM('upi', 'card', 'bank') NOT NULL,
    provider VARCHAR(50),
    last4 VARCHAR(4),
    cardType VARCHAR(20),
    expiryMonth INT,
    expiryYear INT,
    isDefault BOOLEAN DEFAULT FALSE,
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_userId (userId),
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- Create refunds table
CREATE TABLE IF NOT EXISTS refunds (
    id INT PRIMARY KEY AUTO_INCREMENT,
    transactionId VARCHAR(100) NOT NULL,
    userId INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    reason TEXT,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    refundId VARCHAR(100) UNIQUE,
    processedAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_transactionId (transactionId),
    INDEX idx_userId (userId),
    INDEX idx_status (status)
);

-- Create payment_webhooks table
CREATE TABLE IF NOT EXISTS payment_webhooks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    provider VARCHAR(50) NOT NULL,
    event VARCHAR(100) NOT NULL,
    transactionId VARCHAR(100),
    payload JSON NOT NULL,
    signature VARCHAR(255),
    processed BOOLEAN DEFAULT FALSE,
    processedAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_transactionId (transactionId),
    INDEX idx_processed (processed),
    INDEX idx_createdAt (createdAt)
);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_transactions_senderId ON transactions(senderId);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_transactions_createdAt ON transactions(createdAt);
CREATE INDEX IF NOT EXISTS idx_transactions_transactionId ON transactions(transactionId);

-- Update existing transactions with default values
UPDATE transactions 
SET status = 'completed' 
WHERE status IS NULL;

UPDATE transactions 
SET paymentMethod = 'unknown' 
WHERE paymentMethod IS NULL OR paymentMethod = '';

UPDATE transactions 
SET transactionId = CONCAT('TXN', LPAD(id, 10, '0')) 
WHERE transactionId IS NULL OR transactionId = '';

SELECT 'Database schema updated successfully!' AS message;
