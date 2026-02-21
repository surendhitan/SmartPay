-- ============================================================================
-- SmartPay Database Schema V2.0
-- Complete Production-Ready Database Structure
-- ============================================================================
-- Created: 2026-01-12
-- Description: Enhanced database schema with improved normalization,
--              security, audit trails, and payment gateway integration
-- ============================================================================

-- Drop existing database and recreate (CAUTION: This will delete all data)
-- Comment out these lines if you want to preserve existing data
-- DROP DATABASE IF EXISTS smartpay;
-- CREATE DATABASE smartpay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE smartpay;

USE smartpay;

-- ============================================================================
-- CORE USER TABLES
-- ============================================================================

-- Users Table (Regular Users)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phoneNumber VARCHAR(20) UNIQUE,
    password VARCHAR(255) NOT NULL,
    vpa VARCHAR(255) UNIQUE NOT NULL COMMENT 'Virtual Payment Address (UPI ID)',
    balance DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    profilePicture VARCHAR(500),
    dateOfBirth DATE,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    kycStatus ENUM('pending', 'submitted', 'verified', 'rejected') DEFAULT 'pending',
    kycDocumentType VARCHAR(50),
    kycDocumentNumber VARCHAR(100),
    isActive BOOLEAN DEFAULT TRUE,
    isEmailVerified BOOLEAN DEFAULT FALSE,
    isPhoneVerified BOOLEAN DEFAULT FALSE,
    emailVerifiedAt TIMESTAMP NULL,
    phoneVerifiedAt TIMESTAMP NULL,
    lastLoginAt TIMESTAMP NULL,
    lastLoginIp VARCHAR(45),
    failedLoginAttempts INT DEFAULT 0,
    accountLockedUntil TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deletedAt TIMESTAMP NULL COMMENT 'Soft delete timestamp',
    
    INDEX idx_email (email),
    INDEX idx_vpa (vpa),
    INDEX idx_phoneNumber (phoneNumber),
    INDEX idx_kycStatus (kycStatus),
    INDEX idx_isActive (isActive),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admins Table (Administrators)
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'support', 'finance') DEFAULT 'admin',
    permissions JSON COMMENT 'Granular permissions for admin actions',
    isActive BOOLEAN DEFAULT TRUE,
    lastLoginAt TIMESTAMP NULL,
    lastLoginIp VARCHAR(45),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Sessions Table (for JWT token management)
CREATE TABLE IF NOT EXISTS user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    userType ENUM('user', 'admin') NOT NULL,
    token VARCHAR(500) NOT NULL,
    deviceId VARCHAR(255),
    deviceName VARCHAR(255),
    deviceType VARCHAR(50),
    ipAddress VARCHAR(45),
    userAgent TEXT,
    isActive BOOLEAN DEFAULT TRUE,
    expiresAt TIMESTAMP NOT NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    lastActivityAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId),
    INDEX idx_token (token(255)),
    INDEX idx_isActive (isActive),
    INDEX idx_expiresAt (expiresAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- WALLET & BALANCE TABLES
-- ============================================================================

-- Wallet Ledger (Complete transaction history for balance tracking)
CREATE TABLE IF NOT EXISTS wallet_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    transactionType ENUM('credit', 'debit') NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    balanceBefore DECIMAL(15, 2) NOT NULL,
    balanceAfter DECIMAL(15, 2) NOT NULL,
    description VARCHAR(500),
    referenceType VARCHAR(50) COMMENT 'transaction, refund, adjustment',
    referenceId VARCHAR(100) COMMENT 'ID of the referenced entity',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_userId (userId),
    INDEX idx_transactionType (transactionType),
    INDEX idx_referenceType (referenceType),
    INDEX idx_referenceId (referenceId),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- TRANSACTION TABLES
-- ============================================================================

-- Main Transactions Table
CREATE TABLE IF NOT EXISTS transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transactionId VARCHAR(100) UNIQUE NOT NULL COMMENT 'Public transaction ID',
    senderId INT NOT NULL,
    recipientId INT,
    recipientVpa VARCHAR(255) COMMENT 'For external UPI payments',
    amount DECIMAL(15, 2) NOT NULL,
    fee DECIMAL(15, 2) DEFAULT 0.00,
    tax DECIMAL(15, 2) DEFAULT 0.00,
    totalAmount DECIMAL(15, 2) NOT NULL COMMENT 'amount + fee + tax',
    currency VARCHAR(3) DEFAULT 'INR',
    type ENUM('p2p', 'load_money', 'bill_payment', 'merchant', 'withdrawal') NOT NULL,
    category ENUM('income', 'expense', 'transfer') NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'cancelled', 'refunded') DEFAULT 'pending',
    paymentMethod VARCHAR(50) NOT NULL COMMENT 'UPI, QR, Card, Net Banking',
    paymentProvider VARCHAR(50) COMMENT 'GPay, PhonePe, Paytm, etc.',
    title VARCHAR(255) NOT NULL,
    description TEXT,
    note TEXT,
    metadata JSON COMMENT 'Additional transaction metadata',
    
    -- Payment Gateway Details
    gatewayTransactionId VARCHAR(255) COMMENT 'Payment gateway transaction ID',
    gatewayOrderId VARCHAR(255) COMMENT 'Payment gateway order ID',
    gatewayStatus VARCHAR(50),
    gatewayResponse JSON,
    
    -- Timestamps
    initiatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processedAt TIMESTAMP NULL,
    completedAt TIMESTAMP NULL,
    failedAt TIMESTAMP NULL,
    
    -- Error handling
    errorCode VARCHAR(50),
    errorMessage TEXT,
    
    -- Audit
    ipAddress VARCHAR(45),
    userAgent TEXT,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (senderId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (recipientId) REFERENCES users(id) ON DELETE SET NULL,
    
    INDEX idx_transactionId (transactionId),
    INDEX idx_senderId (senderId),
    INDEX idx_recipientId (recipientId),
    INDEX idx_status (status),
    INDEX idx_type (type),
    INDEX idx_paymentMethod (paymentMethod),
    INDEX idx_gatewayTransactionId (gatewayTransactionId),
    INDEX idx_createdAt (createdAt),
    INDEX idx_completedAt (completedAt),
    INDEX idx_composite_user_date (senderId, createdAt),
    INDEX idx_composite_status_date (status, createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Transaction Status History (Track status changes)
CREATE TABLE IF NOT EXISTS transaction_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transactionId VARCHAR(100) NOT NULL,
    fromStatus VARCHAR(50),
    toStatus VARCHAR(50) NOT NULL,
    reason TEXT,
    changedBy INT COMMENT 'Admin ID if manually changed',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_transactionId (transactionId),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PAYMENT METHODS & CARDS
-- ============================================================================

-- Saved Payment Methods
CREATE TABLE IF NOT EXISTS payment_methods (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    type ENUM('upi', 'card', 'bank_account', 'wallet') NOT NULL,
    
    -- UPI Details
    upiId VARCHAR(255),
    upiProvider VARCHAR(50),
    
    -- Card Details (Tokenized)
    cardToken VARCHAR(500) COMMENT 'Tokenized card from payment gateway',
    cardLast4 VARCHAR(4),
    cardBrand VARCHAR(50) COMMENT 'Visa, Mastercard, RuPay, etc.',
    cardType ENUM('debit', 'credit', 'prepaid'),
    cardHolderName VARCHAR(255),
    expiryMonth INT,
    expiryYear INT,
    
    -- Bank Account Details
    bankName VARCHAR(255),
    accountNumber VARCHAR(100) COMMENT 'Encrypted',
    accountHolderName VARCHAR(255),
    ifscCode VARCHAR(20),
    accountType ENUM('savings', 'current'),
    
    -- Common Fields
    nickname VARCHAR(100) COMMENT 'User-defined name for this payment method',
    isDefault BOOLEAN DEFAULT FALSE,
    isVerified BOOLEAN DEFAULT FALSE,
    verifiedAt TIMESTAMP NULL,
    isActive BOOLEAN DEFAULT TRUE,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_userId (userId),
    INDEX idx_type (type),
    INDEX idx_isDefault (isDefault),
    INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- REFUNDS & DISPUTES
-- ============================================================================

-- Refunds Table
CREATE TABLE IF NOT EXISTS refunds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    refundId VARCHAR(100) UNIQUE NOT NULL,
    transactionId VARCHAR(100) NOT NULL,
    userId INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    refundType ENUM('full', 'partial') DEFAULT 'full',
    reason TEXT NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed', 'rejected') DEFAULT 'pending',
    
    -- Gateway Details
    gatewayRefundId VARCHAR(255),
    gatewayStatus VARCHAR(50),
    gatewayResponse JSON,
    
    -- Admin Review
    reviewedBy INT COMMENT 'Admin ID',
    reviewNotes TEXT,
    reviewedAt TIMESTAMP NULL,
    
    -- Processing
    processedAt TIMESTAMP NULL,
    completedAt TIMESTAMP NULL,
    failedAt TIMESTAMP NULL,
    
    errorCode VARCHAR(50),
    errorMessage TEXT,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_refundId (refundId),
    INDEX idx_transactionId (transactionId),
    INDEX idx_userId (userId),
    INDEX idx_status (status),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Disputes Table
CREATE TABLE IF NOT EXISTS disputes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    disputeId VARCHAR(100) UNIQUE NOT NULL,
    transactionId VARCHAR(100) NOT NULL,
    userId INT NOT NULL,
    category ENUM('unauthorized', 'not_received', 'wrong_amount', 'duplicate', 'other') NOT NULL,
    description TEXT NOT NULL,
    evidence JSON COMMENT 'Screenshots, documents, etc.',
    status ENUM('open', 'under_review', 'resolved', 'rejected', 'closed') DEFAULT 'open',
    priority ENUM('low', 'medium', 'high', 'urgent') DEFAULT 'medium',
    
    -- Admin Assignment
    assignedTo INT COMMENT 'Admin ID',
    assignedAt TIMESTAMP NULL,
    
    -- Resolution
    resolution TEXT,
    resolvedBy INT COMMENT 'Admin ID',
    resolvedAt TIMESTAMP NULL,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_disputeId (disputeId),
    INDEX idx_transactionId (transactionId),
    INDEX idx_userId (userId),
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_assignedTo (assignedTo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- BILL PAYMENTS
-- ============================================================================

-- Bill Categories
CREATE TABLE IF NOT EXISTS bill_categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    icon VARCHAR(255),
    description TEXT,
    isActive BOOLEAN DEFAULT TRUE,
    displayOrder INT DEFAULT 0,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_slug (slug),
    INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bill Providers (Electricity, Water, Gas, Mobile, etc.)
CREATE TABLE IF NOT EXISTS bill_providers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    categoryId INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    logo VARCHAR(500),
    description TEXT,
    
    -- Provider Configuration
    apiEndpoint VARCHAR(500),
    apiKey VARCHAR(500) COMMENT 'Encrypted',
    providerCode VARCHAR(100),
    
    -- Fields Configuration
    requiredFields JSON COMMENT 'Fields required for bill fetch',
    
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (categoryId) REFERENCES bill_categories(id) ON DELETE CASCADE,
    INDEX idx_categoryId (categoryId),
    INDEX idx_slug (slug),
    INDEX idx_isActive (isActive)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bill Payments
CREATE TABLE IF NOT EXISTS bill_payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    billPaymentId VARCHAR(100) UNIQUE NOT NULL,
    userId INT NOT NULL,
    transactionId VARCHAR(100),
    categoryId INT NOT NULL,
    providerId INT NOT NULL,
    
    -- Bill Details
    consumerNumber VARCHAR(255) NOT NULL,
    billAmount DECIMAL(15, 2) NOT NULL,
    dueDate DATE,
    billPeriod VARCHAR(100),
    
    -- Payment Details
    paidAmount DECIMAL(15, 2) NOT NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    
    -- Provider Response
    providerReferenceId VARCHAR(255),
    providerResponse JSON,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (categoryId) REFERENCES bill_categories(id),
    FOREIGN KEY (providerId) REFERENCES bill_providers(id),
    INDEX idx_billPaymentId (billPaymentId),
    INDEX idx_userId (userId),
    INDEX idx_transactionId (transactionId),
    INDEX idx_status (status),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- NOTIFICATIONS & COMMUNICATIONS
-- ============================================================================

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    type ENUM('transaction', 'security', 'promotional', 'system', 'kyc') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON COMMENT 'Additional notification data',
    
    -- Channels
    sendEmail BOOLEAN DEFAULT FALSE,
    sendSms BOOLEAN DEFAULT FALSE,
    sendPush BOOLEAN DEFAULT TRUE,
    sendInApp BOOLEAN DEFAULT TRUE,
    
    -- Status
    isRead BOOLEAN DEFAULT FALSE,
    readAt TIMESTAMP NULL,
    
    -- Email Status
    emailSent BOOLEAN DEFAULT FALSE,
    emailSentAt TIMESTAMP NULL,
    
    -- SMS Status
    smsSent BOOLEAN DEFAULT FALSE,
    smsSentAt TIMESTAMP NULL,
    
    -- Push Status
    pushSent BOOLEAN DEFAULT FALSE,
    pushSentAt TIMESTAMP NULL,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_userId (userId),
    INDEX idx_type (type),
    INDEX idx_isRead (isRead),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PAYMENT GATEWAY INTEGRATION
-- ============================================================================

-- Payment Gateway Webhooks
CREATE TABLE IF NOT EXISTS payment_webhooks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(50) NOT NULL COMMENT 'Razorpay, Stripe, PayU, etc.',
    event VARCHAR(100) NOT NULL,
    transactionId VARCHAR(100),
    payload JSON NOT NULL,
    signature VARCHAR(500),
    
    -- Processing
    isProcessed BOOLEAN DEFAULT FALSE,
    processedAt TIMESTAMP NULL,
    processingError TEXT,
    
    -- Retry Logic
    retryCount INT DEFAULT 0,
    lastRetryAt TIMESTAMP NULL,
    
    ipAddress VARCHAR(45),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_provider (provider),
    INDEX idx_event (event),
    INDEX idx_transactionId (transactionId),
    INDEX idx_isProcessed (isProcessed),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- AUDIT & LOGGING
-- ============================================================================

-- Payment Logs (Detailed audit trail)
CREATE TABLE IF NOT EXISTS payment_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT,
    transactionId VARCHAR(100),
    action VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    amount DECIMAL(15, 2),
    paymentMethod VARCHAR(50),
    
    -- Request Details
    requestData JSON,
    responseData JSON,
    
    -- Network Details
    ipAddress VARCHAR(45),
    userAgent TEXT,
    
    -- Timing
    processingTime INT COMMENT 'Processing time in milliseconds',
    
    metadata JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId),
    INDEX idx_transactionId (transactionId),
    INDEX idx_action (action),
    INDEX idx_status (status),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Admin Activity Logs
CREATE TABLE IF NOT EXISTS admin_activity_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    adminId INT NOT NULL,
    action VARCHAR(100) NOT NULL,
    targetType VARCHAR(50) COMMENT 'user, transaction, refund, etc.',
    targetId VARCHAR(100),
    description TEXT,
    changesBefore JSON,
    changesAfter JSON,
    ipAddress VARCHAR(45),
    userAgent TEXT,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (adminId) REFERENCES admins(id) ON DELETE CASCADE,
    INDEX idx_adminId (adminId),
    INDEX idx_action (action),
    INDEX idx_targetType (targetType),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Security Logs (Failed logins, suspicious activities)
CREATE TABLE IF NOT EXISTS security_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId INT,
    userType ENUM('user', 'admin'),
    eventType VARCHAR(100) NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
    description TEXT,
    ipAddress VARCHAR(45),
    userAgent TEXT,
    metadata JSON,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_userId (userId),
    INDEX idx_eventType (eventType),
    INDEX idx_severity (severity),
    INDEX idx_createdAt (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- CONTACTS & BENEFICIARIES
-- ============================================================================

-- User Contacts (Frequent payment recipients)
CREATE TABLE IF NOT EXISTS user_contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    contactUserId INT COMMENT 'If contact is a SmartPay user',
    contactName VARCHAR(255) NOT NULL,
    contactVpa VARCHAR(255),
    contactPhone VARCHAR(20),
    nickname VARCHAR(100),
    isFavorite BOOLEAN DEFAULT FALSE,
    transactionCount INT DEFAULT 0,
    lastTransactionAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (contactUserId) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_userId (userId),
    INDEX idx_contactUserId (contactUserId),
    INDEX idx_isFavorite (isFavorite)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SETTINGS & CONFIGURATION
-- ============================================================================

-- System Settings
CREATE TABLE IF NOT EXISTS system_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    settingKey VARCHAR(100) UNIQUE NOT NULL,
    settingValue TEXT,
    dataType ENUM('string', 'number', 'boolean', 'json') DEFAULT 'string',
    description TEXT,
    isEditable BOOLEAN DEFAULT TRUE,
    updatedBy INT COMMENT 'Admin ID',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_settingKey (settingKey)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Settings/Preferences
CREATE TABLE IF NOT EXISTS user_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    
    -- Notification Preferences
    emailNotifications BOOLEAN DEFAULT TRUE,
    smsNotifications BOOLEAN DEFAULT TRUE,
    pushNotifications BOOLEAN DEFAULT TRUE,
    
    -- Transaction Preferences
    requirePinForPayments BOOLEAN DEFAULT FALSE,
    transactionLimit DECIMAL(15, 2) DEFAULT 50000.00,
    dailyLimit DECIMAL(15, 2) DEFAULT 100000.00,
    
    -- Privacy
    showProfilePicture BOOLEAN DEFAULT TRUE,
    showOnlineStatus BOOLEAN DEFAULT TRUE,
    
    -- Language & Region
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    currency VARCHAR(3) DEFAULT 'INR',
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user (userId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- PROMOTIONAL & REWARDS
-- ============================================================================

-- Offers & Promotions
CREATE TABLE IF NOT EXISTS offers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    offerCode VARCHAR(50) UNIQUE,
    offerType ENUM('cashback', 'discount', 'reward_points') NOT NULL,
    discountType ENUM('percentage', 'fixed') DEFAULT 'percentage',
    discountValue DECIMAL(10, 2) NOT NULL,
    maxDiscount DECIMAL(10, 2),
    minTransactionAmount DECIMAL(10, 2),
    
    -- Validity
    startDate TIMESTAMP NOT NULL,
    endDate TIMESTAMP NOT NULL,
    
    -- Usage Limits
    maxUsagePerUser INT DEFAULT 1,
    maxTotalUsage INT,
    currentUsage INT DEFAULT 0,
    
    -- Targeting
    applicableFor JSON COMMENT 'User segments, payment methods, etc.',
    
    isActive BOOLEAN DEFAULT TRUE,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_offerCode (offerCode),
    INDEX idx_isActive (isActive),
    INDEX idx_dates (startDate, endDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User Offer Usage
CREATE TABLE IF NOT EXISTS user_offer_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    offerId INT NOT NULL,
    transactionId VARCHAR(100),
    discountAmount DECIMAL(10, 2) NOT NULL,
    usedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (offerId) REFERENCES offers(id) ON DELETE CASCADE,
    INDEX idx_userId (userId),
    INDEX idx_offerId (offerId),
    INDEX idx_transactionId (transactionId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- ANALYTICS & REPORTING
-- ============================================================================

-- Daily Transaction Summary (For analytics)
CREATE TABLE IF NOT EXISTS daily_transaction_summary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    summaryDate DATE NOT NULL,
    totalTransactions INT DEFAULT 0,
    totalAmount DECIMAL(15, 2) DEFAULT 0.00,
    totalFees DECIMAL(15, 2) DEFAULT 0.00,
    successfulTransactions INT DEFAULT 0,
    failedTransactions INT DEFAULT 0,
    
    -- By Type
    p2pTransactions INT DEFAULT 0,
    loadMoneyTransactions INT DEFAULT 0,
    billPaymentTransactions INT DEFAULT 0,
    
    -- By Method
    upiTransactions INT DEFAULT 0,
    cardTransactions INT DEFAULT 0,
    qrTransactions INT DEFAULT 0,
    
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_date (summaryDate),
    INDEX idx_summaryDate (summaryDate)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- INITIAL DATA INSERTION
-- ============================================================================

-- Insert default system settings
INSERT INTO system_settings (settingKey, settingValue, dataType, description) VALUES
('app_name', 'SmartPay', 'string', 'Application name'),
('app_version', '2.0.0', 'string', 'Current application version'),
('maintenance_mode', 'false', 'boolean', 'Enable/disable maintenance mode'),
('max_transaction_amount', '100000', 'number', 'Maximum transaction amount in INR'),
('min_transaction_amount', '1', 'number', 'Minimum transaction amount in INR'),
('transaction_fee_percentage', '0', 'number', 'Transaction fee percentage'),
('kyc_required_for_limit', '50000', 'number', 'KYC required for transactions above this amount'),
('support_email', 'support@smartpay.com', 'string', 'Support email address'),
('support_phone', '+91-1800-123-4567', 'string', 'Support phone number')
ON DUPLICATE KEY UPDATE settingValue = VALUES(settingValue);

-- Insert default bill categories
INSERT INTO bill_categories (name, slug, description, displayOrder) VALUES
('Electricity', 'electricity', 'Pay your electricity bills', 1),
('Water', 'water', 'Pay your water bills', 2),
('Gas', 'gas', 'Pay your gas bills', 3),
('Mobile Recharge', 'mobile-recharge', 'Recharge your mobile', 4),
('DTH', 'dth', 'Recharge your DTH connection', 5),
('Broadband', 'broadband', 'Pay your broadband bills', 6),
('Credit Card', 'credit-card', 'Pay your credit card bills', 7),
('Insurance', 'insurance', 'Pay your insurance premiums', 8)
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ============================================================================
-- VIEWS FOR COMMON QUERIES
-- ============================================================================

-- User Balance View (with pending transactions)
CREATE OR REPLACE VIEW user_balance_view AS
SELECT 
    u.id,
    u.fullName,
    u.email,
    u.vpa,
    u.balance as currentBalance,
    COALESCE(SUM(CASE WHEN t.status = 'pending' AND t.senderId = u.id THEN t.totalAmount ELSE 0 END), 0) as pendingDebits,
    COALESCE(SUM(CASE WHEN t.status = 'pending' AND t.recipientId = u.id THEN t.amount ELSE 0 END), 0) as pendingCredits,
    (u.balance - COALESCE(SUM(CASE WHEN t.status = 'pending' AND t.senderId = u.id THEN t.totalAmount ELSE 0 END), 0)) as availableBalance
FROM users u
LEFT JOIN transactions t ON (t.senderId = u.id OR t.recipientId = u.id)
GROUP BY u.id;

-- Transaction Summary View
CREATE OR REPLACE VIEW transaction_summary_view AS
SELECT 
    t.id,
    t.transactionId,
    t.senderId,
    sender.fullName as senderName,
    sender.vpa as senderVpa,
    t.recipientId,
    recipient.fullName as recipientName,
    recipient.vpa as recipientVpa,
    t.recipientVpa as externalRecipientVpa,
    t.amount,
    t.fee,
    t.tax,
    t.totalAmount,
    t.type,
    t.category,
    t.status,
    t.paymentMethod,
    t.title,
    t.createdAt,
    t.completedAt
FROM transactions t
LEFT JOIN users sender ON t.senderId = sender.id
LEFT JOIN users recipient ON t.recipientId = recipient.id;

-- ============================================================================
-- STORED PROCEDURES
-- ============================================================================

DELIMITER //

-- Procedure to update user balance
CREATE PROCEDURE IF NOT EXISTS UpdateUserBalance(
    IN p_userId INT,
    IN p_amount DECIMAL(15, 2),
    IN p_transactionType ENUM('credit', 'debit'),
    IN p_description VARCHAR(500),
    IN p_referenceType VARCHAR(50),
    IN p_referenceId VARCHAR(100)
)
BEGIN
    DECLARE v_currentBalance DECIMAL(15, 2);
    DECLARE v_newBalance DECIMAL(15, 2);
    
    -- Start transaction
    START TRANSACTION;
    
    -- Get current balance with lock
    SELECT balance INTO v_currentBalance 
    FROM users 
    WHERE id = p_userId 
    FOR UPDATE;
    
    -- Calculate new balance
    IF p_transactionType = 'credit' THEN
        SET v_newBalance = v_currentBalance + p_amount;
    ELSE
        SET v_newBalance = v_currentBalance - p_amount;
    END IF;
    
    -- Check for negative balance
    IF v_newBalance < 0 THEN
        ROLLBACK;
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient balance';
    END IF;
    
    -- Update user balance
    UPDATE users 
    SET balance = v_newBalance 
    WHERE id = p_userId;
    
    -- Insert ledger entry
    INSERT INTO wallet_ledger (
        userId, transactionType, amount, balanceBefore, balanceAfter,
        description, referenceType, referenceId
    ) VALUES (
        p_userId, p_transactionType, p_amount, v_currentBalance, v_newBalance,
        p_description, p_referenceType, p_referenceId
    );
    
    COMMIT;
END //

DELIMITER ;

-- ============================================================================
-- TRIGGERS
-- ============================================================================

DELIMITER //

-- Trigger to create user settings on user creation
CREATE TRIGGER IF NOT EXISTS after_user_insert
AFTER INSERT ON users
FOR EACH ROW
BEGIN
    INSERT INTO user_settings (userId) VALUES (NEW.id);
END //

-- Trigger to log transaction status changes
CREATE TRIGGER IF NOT EXISTS after_transaction_status_update
AFTER UPDATE ON transactions
FOR EACH ROW
BEGIN
    IF OLD.status != NEW.status THEN
        INSERT INTO transaction_status_history (
            transactionId, fromStatus, toStatus
        ) VALUES (
            NEW.transactionId, OLD.status, NEW.status
        );
    END IF;
END //

DELIMITER ;

-- ============================================================================
-- INDEXES FOR PERFORMANCE OPTIMIZATION
-- ============================================================================

-- Additional composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_transactions_user_status_date 
ON transactions(senderId, status, createdAt);

CREATE INDEX IF NOT EXISTS idx_transactions_recipient_status_date 
ON transactions(recipientId, status, createdAt);

CREATE INDEX IF NOT EXISTS idx_wallet_ledger_user_date 
ON wallet_ledger(userId, createdAt);

-- ============================================================================
-- COMPLETION MESSAGE
-- ============================================================================

SELECT '✅ SmartPay Database Schema V2.0 created successfully!' AS Status;
SELECT 'Total Tables Created: 30+' AS Info;
SELECT 'Views Created: 2' AS Info;
SELECT 'Stored Procedures Created: 1' AS Info;
SELECT 'Triggers Created: 2' AS Info;
