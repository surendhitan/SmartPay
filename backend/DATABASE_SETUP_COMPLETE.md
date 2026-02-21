# SmartPay Database Setup - Complete ✅

## Database Structure

The SmartPay application now has a clean database setup with **two main tables**:

### 1. **Admins Table** 👨‍💼
- Pre-seeded with built-in admin accounts
- Admins are created during setup and stored in the database
- Used for administrative access to the system

### 2. **Users Table** 👥
- Created dynamically through user registration
- Users register via the registration form
- After registration, users can login with their credentials

---

## ✅ Current Status

### Database: `smartpay_v2`
- ✅ Database created
- ✅ Tables created (admins, users)
- ✅ Admin accounts seeded
- ✅ Backend server running on port 3000

---

## 🔐 Pre-Seeded Admin Credentials

### Super Admin Account
```
Email: admin@smartpay.com
Password: admin123
Role: Super Admin
```

### Support Admin Account
```
Email: support@smartpay.com
Password: support123
Role: Support
```

---

## 📋 Table Schemas

### Admins Table
```sql
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin', 'support') DEFAULT 'admin',
    isActive BOOLEAN DEFAULT TRUE,
    lastLoginAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phoneNumber VARCHAR(20) UNIQUE,
    password VARCHAR(255) NOT NULL,
    vpa VARCHAR(255) UNIQUE NOT NULL,  -- UPI ID
    balance DECIMAL(15, 2) DEFAULT 0.00 NOT NULL,
    profilePicture VARCHAR(500),
    isActive BOOLEAN DEFAULT TRUE,
    lastLoginAt TIMESTAMP NULL,
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## 🚀 How to Use

### For Admin Login
1. Use the pre-seeded credentials above
2. Login through the admin login interface
3. Access admin dashboard and features

### For User Registration & Login
1. **New Users**: Register through the registration form
   - Provide: Full Name, Email, Phone, Password, UPI ID
   - Account will be created in the `users` table
2. **Existing Users**: Login with registered credentials
   - Use email and password to login
   - Access user dashboard and wallet features

---

## 🛠️ Useful Commands

### Start Backend Server
```bash
npm run dev
```

### Seed Admin Accounts (if needed)
```bash
npm run db:seed-admins
```

### Check Database Status
```bash
npx ts-node src/checkDBStatus.ts
```

---

## 📝 Notes

- **Admin accounts** are pre-seeded and ready to use immediately
- **User accounts** are created dynamically when users register
- All passwords are hashed using bcrypt for security
- The database uses `smartpay_v2` to avoid previous tablespace issues
- Backend automatically creates tables on startup if they don't exist

---

## 🎯 Next Steps

1. ✅ Database setup complete
2. ✅ Admin accounts ready
3. 🔄 Implement user registration flow in mobile app
4. 🔄 Implement login authentication for both admins and users
5. 🔄 Connect mobile app to backend API

---

**Status**: Ready for development! 🚀
