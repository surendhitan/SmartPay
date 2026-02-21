const mysql = require('mysql2/promise');

async function checkAdminUsersEndpoint() {
    console.log('🔍 Admin Users Endpoint Diagnostic\n');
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
            database: 'smartpay_v2'
        });

        console.log('   ✅ MySQL connection successful\n');

        // Test 2: Check Users Table
        console.log('📊 Test 2: Users Table');
        const [users] = await connection.execute(`
            SELECT 
                id,
                fullName as name,
                email,
                vpa,
                balance,
                kycStatus,
                isActive,
                isEmailVerified,
                isPhoneVerified,
                createdAt,
                lastLoginAt
            FROM users
            ORDER BY createdAt DESC
            LIMIT 5
        `);

        if (users.length === 0) {
            console.log('   ⚠️  No users found in database!');
            console.log('   💡 Users can register via the mobile app\n');
        } else {
            console.log(`   ✅ Found ${users.length} user(s) (showing first 5):`);
            console.log('');
            users.forEach((user, index) => {
                console.log(`   User ${index + 1}:`);
                console.log(`      ID: ${user.id}`);
                console.log(`      Name: ${user.name}`);
                console.log(`      Email: ${user.email}`);
                console.log(`      VPA: ${user.vpa}`);
                console.log(`      Balance: ₹${parseFloat(user.balance).toFixed(2)}`);
                console.log(`      Status: ${user.isActive ? 'Active' : 'Inactive'}`);
                console.log(`      KYC: ${user.kycStatus}`);
                console.log('');
            });
        }

        // Test 3: Test the exact query used by the endpoint
        console.log('📊 Test 3: Simulating API Response');
        const [apiUsers] = await connection.execute(`
            SELECT 
                id,
                fullName as name,
                email,
                vpa,
                balance,
                kycStatus,
                isActive,
                isEmailVerified,
                isPhoneVerified,
                createdAt,
                lastLoginAt
            FROM users
            ORDER BY createdAt DESC
        `);

        const formattedUsers = apiUsers.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            vpa: user.vpa,
            balance: parseFloat(user.balance),
            status: user.isActive ? 'active' : 'inactive',
            kycStatus: user.kycStatus,
            isEmailVerified: user.isEmailVerified,
            isPhoneVerified: user.isPhoneVerified,
            createdAt: user.createdAt,
            lastLoginAt: user.lastLoginAt
        }));

        console.log('   Expected API Response:');
        console.log(JSON.stringify({
            success: true,
            users: formattedUsers
        }, null, 2));

        // Summary
        console.log('\n' + '━'.repeat(50));
        console.log('\n📋 SUMMARY:\n');

        if (users.length === 0) {
            console.log('⚠️  No users in database');
            console.log('   Action: Register users via mobile app\n');
        } else {
            console.log(`✅ ${users.length} user(s) available`);
            console.log('   API endpoint should return these users\n');
        }

        console.log('🎯 Next Steps:');
        console.log('   1. Ensure backend is running: npm run dev');
        console.log('   2. Check backend logs for API calls');
        console.log('   3. Test endpoint: http://localhost:3000/api/admin/users');
        console.log('   4. Check mobile app console for errors\n');

    } catch (error) {
        console.log('   ❌ Connection failed!\n');
        console.log('🔧 TROUBLESHOOTING:\n');

        if (error.code === 'ECONNREFUSED') {
            console.log('   Problem: MySQL is not running');
            console.log('   Solution:');
            console.log('   - Open XAMPP Control Panel');
            console.log('   - Click "Start" next to MySQL');
            console.log('   - Wait for it to show "Running"\n');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('   Problem: Database "smartpay_v2" does not exist');
            console.log('   Solution:');
            console.log('   - Check .env file for correct DB_NAME');
            console.log('   - Run: npm run db:reset\n');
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
checkAdminUsersEndpoint().catch(console.error);
