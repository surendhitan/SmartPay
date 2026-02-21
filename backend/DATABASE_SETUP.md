# SmartPay Database Setup Guide

## 🎯 Overview
- **Admin Accounts**: Pre-configured (built-in)
- **User Accounts**: Created via Registration Form

## 🚀 Quick Start

### Step 1: Initialize Database
```bash
npm run db:init-v2
```

This will:
- ✅ Create all database tables
- ✅ Seed admin accounts (built-in)
- ✅ Configure system settings

### Step 2: Start Backend
```bash
npm run dev
```

## 👤 Built-in Admin Accounts

### Super Admin
- **Email**: `admin@smartpay.com`
- **Password**: `admin123`
- **Role**: Super Admin (Full Access)

### Support Admin
- **Email**: `support@smartpay.com`
- **Password**: `admin123`
- **Role**: Support (Customer Support)

### Finance Admin
- **Email**: `finance@smartpay.com`
- **Password**: `admin123`
- **Role**: Finance (Financial Operations)

## 📝 User Registration

Users must register through the registration form with:
- Full Name
- Email Address
- Phone Number (optional)
- Password
- UPI ID (Virtual Payment Address)

**Example UPI ID**: `username@paytm`, `user@phonepe`, etc.

### Registration Benefits
- ✅ Welcome bonus: ₹1,000
- ✅ Instant account activation
- ✅ Welcome notification

## 🔐 Login Flow

### For Users
1. Register via `/api/auth/register`
2. Login via `/api/auth/login`
3. Access user dashboard

### For Admins
1. Use built-in credentials
2. Login via `/api/auth/admin/login`
3. Access admin dashboard

## 📊 Database Tables Created

### Core Tables
- `users` - User accounts (created via registration)
- `admins` - Admin accounts (built-in only)
- `transactions` - All payment transactions
- `payment_methods` - Saved payment methods
- `user_contacts` - Frequent recipients
- `notifications` - User notifications
- `system_settings` - App configuration

## 🔄 Reset Database (if needed)

```bash
# Stop backend
# Then run:
npm run db:init-v2
```

## 📱 API Endpoints

### Authentication
```
POST /api/auth/register       - User registration
POST /api/auth/login          - User login
POST /api/auth/admin/login    - Admin login
GET  /api/auth/user/:userId   - Get user profile
```

### Example Registration Request
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+919876543210",
  "password": "secure123",
  "vpa": "john@paytm"
}
```

### Example Login Request
```json
{
  "email": "john@example.com",
  "password": "secure123"
}
```

## ✅ Verification Checklist

After initialization:
- [ ] Database tables created
- [ ] Admin accounts accessible
- [ ] System settings configured
- [ ] Backend running without errors
- [ ] Registration endpoint working
- [ ] Login endpoint working

## 🆘 Troubleshooting

### Database Connection Error
```bash
# Check MySQL is running
# Verify credentials in .env file
```

### Admin Login Failed
```bash
# Ensure you ran: npm run db:init-v2
# Use exact credentials: admin@smartpay.com / admin123
```

### User Registration Failed
```bash
# Check all required fields are provided
# Ensure UPI ID format is correct (username@provider)
# Verify email is unique
```

## 📞 Support
For issues, check the backend console logs for detailed error messages.
