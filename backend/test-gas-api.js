// Gas Flow API Test Script
// Run with: node test-gas-api.js

const API_BASE_URL = 'http://localhost:3000';

// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
    console.log('\n' + '='.repeat(60));
    log(title, 'cyan');
    console.log('='.repeat(60));
}

async function testGetGasProviders() {
    logSection('TEST 1: Get Gas Providers');

    try {
        log('📡 Fetching providers from: GET /api/bills/gas-providers', 'blue');

        const response = await fetch(`${API_BASE_URL}/api/bills/gas-providers`);
        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Gas providers fetched successfully', 'green');
            log(`   Found ${data.providers.length} providers:`, 'green');

            const pngProviders = data.providers.filter(p => p.type === 'PNG');
            const lpgProviders = data.providers.filter(p => p.type === 'LPG');

            log(`\n   PNG Providers (${pngProviders.length}):`, 'cyan');
            pngProviders.forEach(p => {
                console.log(`   • ${p.name} - ${p.paramName}`);
            });

            log(`\n   LPG Providers (${lpgProviders.length}):`, 'cyan');
            lpgProviders.forEach(p => {
                console.log(`   • ${p.name} - ${p.paramName}`);
            });

            return data.providers;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testGasBillPayment(userId, amount, billerName, billNumber) {
    logSection('TEST 2: Gas Bill Payment');

    try {
        log('📡 Processing payment: POST /api/bills/pay', 'blue');

        const payload = {
            userId: parseInt(userId),
            categoryId: 'gas',
            amount: parseFloat(amount),
            billerName: billerName,
            billNumber: billNumber,
            method: 'WALLET',
            billDetails: {
                consumerName: 'Test User',
                billDate: new Date().toLocaleDateString(),
                dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                amount: parseFloat(amount),
                isDue: true
            }
        };

        log('   Payload:', 'blue');
        console.log(JSON.stringify(payload, null, 2));

        const response = await fetch(`${API_BASE_URL}/api/bills/pay`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Payment processed successfully', 'green');
            log(`   Transaction ID: ${data.transactionId || 'N/A'}`, 'green');
            log(`   Amount: ₹${amount}`, 'green');
            log(`   Biller: ${billerName}`, 'green');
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

async function testCompleteFlow() {
    logSection('TEST 3: Complete Gas Flow Simulation');

    try {
        log('🚀 Starting complete flow test...', 'yellow');

        // Step 1: Get Providers
        log('\n📍 Step 1: Fetching gas providers...', 'cyan');
        const providers = await testGetGasProviders();
        if (!providers || providers.length === 0) {
            throw new Error('No providers found');
        }

        // Step 2: Select first PNG provider
        const selectedProvider = providers.find(p => p.type === 'PNG') || providers[0];
        log(`\n📍 Step 2: Selected provider: ${selectedProvider.name}`, 'cyan');
        log(`   Type: ${selectedProvider.type}`, 'cyan');
        log(`   Parameter: ${selectedProvider.paramName}`, 'cyan');

        // Step 3: Simulate bill fetch
        const mockAmount = 850;
        log(`\n📍 Step 3: Bill fetched`, 'cyan');
        log(`   Amount: ₹${mockAmount}`, 'cyan');
        log(`   Consumer Number: 123456789`, 'cyan');

        // Step 4: Process Payment
        log('\n📍 Step 4: Processing payment...', 'cyan');
        const payment = await testGasBillPayment(
            1, // userId
            mockAmount,
            selectedProvider.name,
            '123456789' // consumer number
        );

        if (payment) {
            logSection('🎉 COMPLETE FLOW TEST SUCCESSFUL!');
            log('Summary:', 'green');
            log(`  • Provider: ${selectedProvider.name}`, 'green');
            log(`  • Type: ${selectedProvider.type}`, 'green');
            log(`  • Amount: ₹${mockAmount}`, 'green');
            log(`  • Consumer Number: 123456789`, 'green');
            log(`  • Status: ✅ Paid`, 'green');
            log(`  • Transaction ID: ${payment.transactionId || 'N/A'}`, 'green');
        } else {
            throw new Error('Payment failed');
        }

    } catch (error) {
        log('\n❌ FLOW TEST FAILED: ' + error.message, 'red');
    }
}

// Main execution
async function main() {
    console.clear();
    log('╔════════════════════════════════════════════════════════════╗', 'cyan');
    log('║         GAS FLOW API TEST - SmartPay Backend              ║', 'cyan');
    log('╚════════════════════════════════════════════════════════════╝', 'cyan');

    log(`\n🌐 API Base URL: ${API_BASE_URL}`, 'blue');
    log('⏰ Test started at: ' + new Date().toLocaleString(), 'blue');

    // Run individual tests
    const providers = await testGetGasProviders();

    if (providers && providers.length > 0) {
        // Test payment with first provider
        const firstProvider = providers[0];
        await testGasBillPayment(1, 850, firstProvider.name, '123456789');
    }

    // Run complete flow
    await testCompleteFlow();

    logSection('✨ All Tests Completed');
    log('⏰ Test finished at: ' + new Date().toLocaleString(), 'blue');
}

// Run tests
main().catch(error => {
    log('\n💥 FATAL ERROR: ' + error.message, 'red');
    console.error(error);
    process.exit(1);
});
