const mysql = require('mysql2/promise');

async function checkLoginIssues() {
    console.log('🔍 SmartPay Login Issues Diagnostic Tool\n');
    console.log('━'.repeat(50));

    let connection;

    try {
        // Test 1: Check MySQL Connection
        console.log('\n📊 Test 1: MySQL Connection');
        console.log('   Attempting to connect to database...');

        connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'smartpay'
        });

        console.log('   ✅ MySQL connection successful\n');

        // Test 2: Check Admins Table
        console.log('📊 Test 2: Admin Accounts');
        const [admins] = await connection.execute(
            'SELECT id, fullName, email, role, isActive FROM admins'
        );

        if (admins.length === 0) {
            console.log('   ❌ No admin accounts found!');
            console.log('   🔧 Fix: Run "npm run db:seed-admins"\n');
        } else {
            console.log(`   ✅ Found ${admins.length} admin account(s):`);
            admins.forEach(admin => {
                console.log(`      - ${admin.fullName} (${admin.email})`);
                console.log(`        Role: ${admin.role}, Active: ${admin.isActive ? 'Yes' : 'No'}`);
            });
            console.log('');
        }

        // Test 3: Check Users Table
        console.log('📊 Test 3: User Accounts');
        const [users] = await connection.execute(
            'SELECT id, fullName, email, phoneNumber, balance, isActive FROM users LIMIT 5'
        );

        if (users.length === 0) {
            console.log('   ⚠️  No user accounts found');
            console.log('   💡 Users can register via the mobile app\n');
        } else {
            console.log(`   ✅ Found ${users.length} user account(s) (showing first 5):`);
            users.forEach(user => {
                console.log(`      - ${user.fullName} (${user.email})`);
                console.log(`        Phone: ${user.phoneNumber}, Balance: ₹${user.balance}`);
            });
            console.log('');
        }

        // Test 4: Check Transactions
        console.log('📊 Test 4: Recent Transactions');
        const [transactions] = await connection.execute(
            'SELECT COUNT(*) as count FROM transactions'
        );
        console.log(`   ℹ️  Total transactions: ${transactions[0].count}\n`);

        // Test 5: Verify Password Hashing
        console.log('📊 Test 5: Password Security Check');
        const [adminPasswords] = await connection.execute(
            'SELECT email, password FROM admins LIMIT 1'
        );

        if (adminPasswords.length > 0) {
            const passwordHash = adminPasswords[0].password;
            if (passwordHash.startsWith('$2a$') || passwordHash.startsWith('$2b$')) {
                console.log('   ✅ Passwords are properly hashed (bcrypt)\n');
            } else {
                console.log('   ❌ Passwords are NOT properly hashed!');
                console.log('   🔧 Fix: Re-run "npm run db:seed-admins"\n');
            }
        }

        // Summary
        console.log('━'.repeat(50));
        console.log('\n📋 SUMMARY & RECOMMENDATIONS:\n');

        if (admins.length === 0) {
            console.log('❌ CRITICAL: No admin accounts found');
            console.log('   Action Required: npm run db:seed-admins\n');
        } else {
            console.log('✅ Admin Login Credentials:');
            console.log('   Email: admin@smartpay.com');
            console.log('   Password: admin123\n');
        }

        if (users.length === 0) {
            console.log('⚠️  No users registered yet');
            console.log('   Users can register via the mobile app\n');
        } else {
            console.log(`✅ ${users.length} user(s) can login\n`);
        }

        console.log('🎯 Next Steps:');
        console.log('   1. Ensure backend is running: npm run dev');
        console.log('   2. Ensure mobile app is running: npm start');
        console.log('   3. Test admin login with admin@smartpay.com / admin123');
        console.log('   4. Test user login with registered credentials\n');

    } catch (error) {
        console.log('   ❌ Connection failed!\n');
        console.log('🔧 TROUBLESHOOTING:\n');

        if (error.code === 'ECONNREFUSED') {
            console.log('   Problem: MySQL is not running');
            console.log('   Solution:');
            console.log('   - Open XAMPP Control Panel');
            console.log('   - Click "Start" next to MySQL');
            console.log('   - Wait for it to show "Running"');
            console.log('   - Then run this script again\n');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('   Problem: Database "smartpay" does not exist');
            console.log('   Solution:');
            console.log('   - Run: npm run db:reset');
            console.log('   - Then run: npm run db:seed-admins\n');
        } else {
            console.log(`   Error: ${error.message}`);
            console.log(`   Code: ${error.code}\n`);
        }
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

// Run the diagnostic
checkLoginIssues().catch(console.error);
