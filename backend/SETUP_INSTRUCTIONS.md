# 🚀 SmartPay Database Setup Instructions

## ⚠️ Fix for Error #1932 "Table doesn't exist in engine"

This error occurs when MySQL can't create InnoDB tables properly. Follow these steps:

## 📋 Step-by-Step Setup

### Step 1: Run SQL Script Directly in MySQL

Open MySQL command line or phpMyAdmin and run:

```bash
mysql -u root -p < init_database.sql
```

**OR** if you're using MySQL Workbench or phpMyAdmin:
1. Open the file `init_database.sql`
2. Copy all contents
3. Paste into SQL query window
4. Execute

This will:
- ✅ Create `smartpay_db` database
- ✅ Create all tables (users, admins, transactions, etc.)
- ✅ Insert system settings

### Step 2: Seed Admin Accounts

After the SQL script runs successfully, seed the admin accounts:

```bash
npm run db:seed-admins
```

This creates:
- ✅ Super Admin: `admin@smartpay.com` / `admin123`
- ✅ Support Admin: `support@smartpay.com` / `admin123`
- ✅ Finance Admin: `finance@smartpay.com` / `admin123`

### Step 3: Start Backend

```bash
npm run dev
```

## 📊 Database Structure

### Tables Created:
1. **users** - User accounts (created via registration)
2. **admins** - Admin accounts (built-in only)
3. **transactions** - All payment transactions
4. **payment_methods** - Saved payment methods
5. **user_contacts** - Frequent recipients
6. **notifications** - User notifications
7. **system_settings** - App configuration

## 🔐 Admin Login

After setup, you can login as admin:
- **Email**: `admin@smartpay.com`
- **Password**: `admin123`
- **Endpoint**: `POST /api/auth/admin/login`

## 👥 User Registration

Users register through the app:
- **Endpoint**: `POST /api/auth/register`
- **Required**: fullName, email, password, vpa (UPI ID)
- **Welcome Bonus**: ₹1,000

## ✅ Verify Setup

Check if tables were created:

```sql
USE smartpay_db;
SHOW TABLES;
```

You should see:
```
+------------------------+
| Tables_in_smartpay_db  |
+------------------------+
| admins                 |
| notifications          |
| payment_methods        |
| system_settings        |
| transactions           |
| user_contacts          |
| users                  |
+------------------------+
```

## 🆘 Troubleshooting

### If tables still don't create:

1. **Check MySQL is running**:
   ```bash
   mysql --version
   ```

2. **Check InnoDB is enabled**:
   ```sql
   SHOW ENGINES;
   ```
   InnoDB should show "DEFAULT" or "YES"

3. **Check MySQL error log** for detailed errors

4. **Try creating database manually**:
   ```sql
   CREATE DATABASE smartpay_db;
   USE smartpay_db;
   ```
   Then run the table creation commands one by one

### If admin seeding fails:

1. Check database connection in `.env`
2. Verify tables exist: `SHOW TABLES;`
3. Check for existing admins: `SELECT * FROM admins;`

## 📝 Next Steps

After successful setup:
1. ✅ Backend is running on port 3000
2. ✅ Admin can login
3. ✅ Users can register
4. ✅ Ready for mobile app integration

## 🔄 Reset Database (if needed)

To start fresh:

```sql
DROP DATABASE smartpay_db;
```

Then repeat Step 1 and Step 2.
