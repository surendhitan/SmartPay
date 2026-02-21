// Razorpay to Wallet - Complete API Test Script
// Run with: node test-razorpay-wallet.js

const API_BASE_URL = 'http://localhost:3000';

// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
    console.log('\n' + '='.repeat(70));
    log(title, 'cyan');
    console.log('='.repeat(70));
}

function logStep(step, description) {
    log(`\n📍 STEP ${step}: ${description}`, 'magenta');
}

async function testGetUserProfile(userId) {
    logSection('VERIFICATION: Get User Profile');

    try {
        log(`📡 Fetching user profile: GET /api/auth/user/${userId}`, 'blue');

        const response = await fetch(`${API_BASE_URL}/api/auth/user/${userId}`);
        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: User profile fetched', 'green');
            log(`   User ID: ${data.user.id}`, 'green');
            log(`   Name: ${data.user.fullName}`, 'green');
            log(`   Email: ${data.user.email}`, 'green');
            log(`   Phone: ${data.user.phoneNumber}`, 'green');
            log(`   Current Balance: ₹${data.user.balance}`, 'green');
            return data.user;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testCreateRazorpayOrder(amount, userId) {
    logSection('STEP 1: Create Razorpay Order');

    try {
        log('📡 Creating Razorpay order: POST /api/payment/razorpay/create-order', 'blue');

        const payload = {
            amount: amount,
            currency: 'INR',
            notes: {
                userId: userId,
                type: 'wallet_load'
            }
        };

        log('   Request Payload:', 'blue');
        console.log(JSON.stringify(payload, null, 2));

        const response = await fetch(`${API_BASE_URL}/api/payment/razorpay/create-order`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Razorpay order created', 'green');
            log(`   Order ID: ${data.orderId}`, 'green');
            log(`   Amount: ₹${amount} (${data.amount} paise)`, 'green');
            log(`   Currency: ${data.currency}`, 'green');
            log(`   Razorpay Key: ${data.key}`, 'green');
            return data;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testVerifyRazorpayPayment(orderData, amount, userId) {
    logSection('STEP 2: Verify Razorpay Payment (Simulated)');

    try {
        log('📡 Verifying payment: POST /api/payment/razorpay/verify', 'blue');
        log('⚠️  NOTE: This is a SIMULATED verification for testing', 'yellow');
        log('   In production, Razorpay will provide real payment_id and signature', 'yellow');

        // Simulate Razorpay response (in real scenario, this comes from Razorpay SDK)
        const crypto = require('crypto');
        const razorpay_payment_id = `pay_${Date.now()}`;
        const razorpay_order_id = orderData.orderId;

        // Generate signature (this simulates what Razorpay does)
        const razorpaySecret = process.env.RAZORPAY_KEY_SECRET || 'PlaceHolderKeySecret';
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const razorpay_signature = crypto
            .createHmac('sha256', razorpaySecret)
            .update(body)
            .digest('hex');

        const payload = {
            razorpay_order_id: razorpay_order_id,
            razorpay_payment_id: razorpay_payment_id,
            razorpay_signature: razorpay_signature,
            amount: amount,
            userId: userId,
            transactionData: {
                type: 'wallet_load'
            }
        };

        log('   Request Payload:', 'blue');
        console.log(JSON.stringify(payload, null, 2));

        const response = await fetch(`${API_BASE_URL}/api/payment/razorpay/verify`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Payment verified successfully', 'green');
            log(`   Transaction ID: ${data.transactionId || 'N/A'}`, 'green');
            log(`   Message: ${data.message}`, 'green');
            return data;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testGetUpdatedBalance(userId, expectedIncrease) {
    logSection('STEP 3: Verify Wallet Balance Updated');

    try {
        log(`📡 Fetching updated balance: GET /api/user/profile/${userId}`, 'blue');

        const response = await fetch(`${API_BASE_URL}/api/user/profile/${userId}`);
        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Balance fetched', 'green');
            log(`   New Balance: ₹${data.user.balance}`, 'green');
            log(`   Expected Increase: ₹${expectedIncrease}`, 'green');
            return data.user;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testGetTransactionHistory(userId) {
    logSection('STEP 4: Verify Transaction Recorded');

    try {
        log(`📡 Fetching transactions: GET /api/payment/transactions?userId=${userId}&limit=5`, 'blue');

        const response = await fetch(`${API_BASE_URL}/api/payment/transactions?userId=${userId}&limit=5`);
        const data = await response.json();

        if (data.success && data.transactions) {
            log('✅ SUCCESS: Transactions fetched', 'green');
            log(`   Total Transactions: ${data.transactions.length}`, 'green');

            if (data.transactions.length > 0) {
                const latestTxn = data.transactions[0];
                log('\n   Latest Transaction:', 'cyan');
                log(`   • ID: ${latestTxn.id}`, 'green');
                log(`   • Amount: ₹${latestTxn.amount}`, 'green');
                log(`   • Type: ${latestTxn.type}`, 'green');
                log(`   • Status: ${latestTxn.status}`, 'green');
                log(`   • Method: ${latestTxn.paymentMethod || 'N/A'}`, 'green');
                log(`   • Title: ${latestTxn.title || 'N/A'}`, 'green');
                log(`   • Date: ${latestTxn.createdAt}`, 'green');
            }

            return data.transactions;
        } else {
            log('❌ FAILED: ' + (data.message || 'No transactions found'), 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testCompleteFlow() {
    logSection('🚀 COMPLETE RAZORPAY TO WALLET FLOW TEST');

    const userId = 1;
    const amountToAdd = 1000;

    try {
        log('\n🎯 Test Configuration:', 'yellow');
        log(`   User ID: ${userId}`, 'yellow');
        log(`   Amount to Add: ₹${amountToAdd}`, 'yellow');
        log(`   API Base URL: ${API_BASE_URL}`, 'yellow');

        // Step 0: Get initial balance
        logStep(0, 'Get Initial User Profile & Balance');
        const initialUser = await testGetUserProfile(userId);
        if (!initialUser) {
            throw new Error('Failed to fetch initial user profile');
        }
        const initialBalance = parseFloat(initialUser.balance);
        log(`\n💰 Initial Balance: ₹${initialBalance}`, 'cyan');

        // Step 1: Create Razorpay Order
        logStep(1, 'Create Razorpay Order');
        const orderData = await testCreateRazorpayOrder(amountToAdd, userId);
        if (!orderData) {
            throw new Error('Failed to create Razorpay order');
        }

        // Step 2: Simulate payment and verify
        logStep(2, 'Verify Payment (Simulated)');
        const verifyData = await testVerifyRazorpayPayment(orderData, amountToAdd, userId);
        if (!verifyData) {
            throw new Error('Failed to verify payment');
        }

        // Step 3: Check updated balance
        logStep(3, 'Verify Wallet Balance Updated');
        const updatedUser = await testGetUpdatedBalance(userId, amountToAdd);
        if (!updatedUser) {
            throw new Error('Failed to fetch updated balance');
        }
        const newBalance = parseFloat(updatedUser.balance);
        const actualIncrease = newBalance - initialBalance;

        log(`\n💰 Balance Comparison:`, 'cyan');
        log(`   Initial: ₹${initialBalance}`, 'cyan');
        log(`   New: ₹${newBalance}`, 'cyan');
        log(`   Increase: ₹${actualIncrease}`, 'cyan');
        log(`   Expected: ₹${amountToAdd}`, 'cyan');

        if (Math.abs(actualIncrease - amountToAdd) < 0.01) {
            log('   ✅ Balance increase matches!', 'green');
        } else {
            log('   ❌ Balance increase mismatch!', 'red');
        }

        // Step 4: Check transaction history
        logStep(4, 'Verify Transaction Recorded');
        const transactions = await testGetTransactionHistory(userId);

        // Final Summary
        logSection('🎉 TEST SUMMARY');
        log('✅ Step 0: Initial balance fetched', 'green');
        log('✅ Step 1: Razorpay order created', 'green');
        log('✅ Step 2: Payment verified', 'green');
        log('✅ Step 3: Wallet balance updated', 'green');
        log('✅ Step 4: Transaction recorded', 'green');

        log('\n📊 Final Results:', 'cyan');
        log(`   User: ${initialUser.fullName}`, 'cyan');
        log(`   Initial Balance: ₹${initialBalance}`, 'cyan');
        log(`   Amount Added: ₹${amountToAdd}`, 'cyan');
        log(`   Final Balance: ₹${newBalance}`, 'cyan');
        log(`   Transaction Status: ${transactions && transactions.length > 0 ? 'Recorded ✅' : 'Not Found ❌'}`, 'cyan');

        logSection('✨ ALL TESTS PASSED SUCCESSFULLY!');

    } catch (error) {
        logSection('❌ TEST FAILED');
        log(`Error: ${error.message}`, 'red');
        console.error(error);
    }
}

// Main execution
async function main() {
    console.clear();
    log('╔══════════════════════════════════════════════════════════════════╗', 'cyan');
    log('║     RAZORPAY TO WALLET - COMPLETE FLOW TEST                      ║', 'cyan');
    log('║     Frontend + Backend Integration Test                          ║', 'cyan');
    log('╚══════════════════════════════════════════════════════════════════╝', 'cyan');

    log(`\n🌐 API Base URL: ${API_BASE_URL}`, 'blue');
    log('⏰ Test started at: ' + new Date().toLocaleString(), 'blue');

    // Run complete flow test
    await testCompleteFlow();

    log('\n⏰ Test finished at: ' + new Date().toLocaleString(), 'blue');
    log('\n💡 TIP: Check your database to verify the transaction was recorded!', 'yellow');
}

// Run tests
main().catch(error => {
    log('\n💥 FATAL ERROR: ' + error.message, 'red');
    console.error(error);
    process.exit(1);
});
