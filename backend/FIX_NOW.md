# 🔍 Database Status Check

## Current Issue
The backend is showing error: **"Table 'smartpay_db.users' doesn't exist in engine"**

This means the SQL initialization script hasn't been run yet.

---

## ✅ SOLUTION - Run This Now

### Step 1: Check if Database Exists

Open **phpMyAdmin** or **MySQL Workbench** and run:

```sql
SHOW DATABASES LIKE 'smartpay_db';
```

**If database doesn't exist:**
```sql
CREATE DATABASE smartpay_db;
```

### Step 2: Run Initialization Script

**In phpMyAdmin:**
1. Select `smartpay_db` database from left sidebar
2. Click "SQL" tab
3. Open file: `backend/init_database.sql`
4. Copy **ALL** content (180 lines)
5. Paste into SQL window
6. Click "Go"

**In MySQL Workbench:**
1. File → Open SQL Script
2. Select `backend/init_database.sql`
3. Click Execute (⚡ icon)

### Step 3: Verify Tables Created

Run this in SQL:
```sql
USE smartpay_db;
SHOW TABLES;
```

You should see:
```
admins
notifications
payment_methods
system_settings
transactions
user_contacts
users
```

### Step 4: Seed Admin Accounts

In your terminal:
```bash
cd backend
npm run db:seed-admins
```

Expected output:
```
✅ Super Admin created
   📧 Email: admin@smartpay.com
   🔑 Password: admin123

✅ Support Admin created
   📧 Email: support@smartpay.com
   🔑 Password: admin123

✅ Finance Admin created
   📧 Email: finance@smartpay.com
   🔑 Password: admin123
```

### Step 5: Verify Admin Data

Run in SQL:
```sql
SELECT * FROM admins;
```

You should see 3 admin accounts.

### Step 6: Start Backend

```bash
npm run dev
```

Backend should start without errors! ✅

---

## 📊 Quick Check Script

I've created `check_database.sql` - run this anytime to see:
- All tables
- Record counts
- Admin accounts
- User accounts
- Recent transactions

---

## ⚠️ Important Notes

1. **Admin accounts are BUILT-IN** - Created by SQL seed script
2. **User accounts are DYNAMIC** - Created via registration API
3. **Tables MUST exist** before backend can start
4. **Run init_database.sql FIRST**, then seed admins

---

## 🆘 If Still Not Working

### Check MySQL is Running:
```bash
# Windows
services.msc
# Look for MySQL service
```

### Check .env Configuration:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=smartpay_db
```

### Manual Table Creation:
If SQL script fails, create tables one by one from `init_database.sql`

---

## ✅ Success Checklist

- [ ] Database `smartpay_db` exists
- [ ] 7 tables created (users, admins, transactions, etc.)
- [ ] 3 admin accounts seeded
- [ ] System settings inserted
- [ ] Backend starts without errors
- [ ] Can test admin login API

---

**Next Step:** Run the SQL script in phpMyAdmin NOW! 🚀
