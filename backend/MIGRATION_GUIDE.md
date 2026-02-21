# SmartPay Database Migration Guide

## Overview
This guide helps you migrate from the current database schema to the new enhanced V2.0 schema.

## Migration Options

### Option 1: Fresh Installation (Recommended for Development)
**⚠️ WARNING: This will DELETE all existing data**

```bash
# 1. Backup existing database
mysqldump -u root -p smartpay > backup_smartpay_$(date +%Y%m%d).sql

# 2. Run the new schema
mysql -u root -p smartpay < database_schema_v2.sql

# 3. Seed with new data
npm run seed
```

### Option 2: Incremental Migration (For Production)
**✅ Preserves existing data**

```bash
# 1. Backup existing database
mysqldump -u root -p smartpay > backup_smartpay_$(date +%Y%m%d).sql

# 2. Run migration script
mysql -u root -p smartpay < migration_incremental.sql

# 3. Verify data integrity
npm run db:verify
```

## What's New in V2.0

### New Tables
- `wallet_ledger` - Complete balance tracking
- `transaction_status_history` - Status change audit
- `payment_methods` - Saved payment methods
- `refunds` - Refund management
- `disputes` - Dispute handling
- `bill_categories` & `bill_providers` - Bill payment structure
- `bill_payments` - Bill payment records
- `notifications` - User notifications
- `payment_webhooks` - Gateway webhook handling
- `payment_logs` - Detailed audit trail
- `admin_activity_logs` - Admin action tracking
- `security_logs` - Security event logging
- `user_contacts` - Frequent recipients
- `system_settings` - App configuration
- `user_settings` - User preferences
- `offers` & `user_offer_usage` - Promotions
- `daily_transaction_summary` - Analytics
- `user_sessions` - Session management

### Enhanced Existing Tables
- **users**: Added KYC, verification, security fields
- **admins**: Added roles and permissions
- **transactions**: Added gateway integration, metadata, audit fields

### Database Features
- ✅ Stored procedures for balance updates
- ✅ Triggers for automatic logging
- ✅ Views for common queries
- ✅ Comprehensive indexing
- ✅ Foreign key constraints
- ✅ Soft delete support

## Post-Migration Steps

1. **Update Backend Code**
   - Update models to match new schema
   - Update controllers to use new fields
   - Implement new features (refunds, disputes, etc.)

2. **Test Thoroughly**
   - Run all API endpoints
   - Test payment flows
   - Verify balance calculations

3. **Monitor Performance**
   - Check query performance
   - Monitor index usage
   - Optimize as needed

## Rollback Plan

If migration fails:
```bash
# Restore from backup
mysql -u root -p smartpay < backup_smartpay_YYYYMMDD.sql
```

## Support
For issues, check logs and verify:
- Database connection
- User permissions
- Table creation success
