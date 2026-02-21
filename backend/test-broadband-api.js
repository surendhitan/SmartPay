// Broadband Flow API Test Script
// Run with: node test-broadband-api.js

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

async function testGetOperators() {
    logSection('TEST 1: Get Broadband Operators');

    try {
        log('📡 Fetching operators from: GET /api/bills/broadband-operators', 'blue');

        const response = await fetch(`${API_BASE_URL}/api/bills/broadband-operators`);
        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Operators fetched successfully', 'green');
            log(`   Found ${data.operators.length} operators:`, 'green');
            data.operators.forEach(op => {
                console.log(`   • ${op.name} (${op.id})`);
            });
            return data.operators;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testGetPlans(operatorId, operatorName) {
    logSection(`TEST 2: Get Broadband Plans for ${operatorName}`);

    try {
        log(`📡 Fetching plans from: GET /api/bills/broadband-plans/${operatorId}`, 'blue');

        const response = await fetch(`${API_BASE_URL}/api/bills/broadband-plans/${operatorId}`);
        const data = await response.json();

        if (data.success) {
            log('✅ SUCCESS: Plans fetched successfully', 'green');
            log(`   Found ${data.plans.length} plans:`, 'green');
            data.plans.forEach(plan => {
                console.log(`   • ₹${plan.amount} - ${plan.speed} - ${plan.validity} ${plan.popular ? '⭐' : ''}`);
                console.log(`     ${plan.description}`);
            });
            return data.plans;
        } else {
            log('❌ FAILED: ' + data.message, 'red');
            return null;
        }
    } catch (error) {
        log('❌ ERROR: ' + error.message, 'red');
        return null;
    }
}

async function testBillPayment(userId, amount, billerName, billNumber) {
    logSection('TEST 3: Broadband Bill Payment');

    try {
        log('📡 Processing payment: POST /api/bills/pay', 'blue');

        const payload = {
            userId: parseInt(userId),
            categoryId: 'broadband',
            amount: parseFloat(amount),
            billerName: billerName,
            billNumber: billNumber,
            method: 'WALLET'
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
    logSection('TEST 4: Complete Broadband Flow Simulation');

    try {
        log('🚀 Starting complete flow test...', 'yellow');

        // Step 1: Get Operators
        log('\n📍 Step 1: Fetching operators...', 'cyan');
        const operators = await testGetOperators();
        if (!operators || operators.length === 0) {
            throw new Error('No operators found');
        }

        // Step 2: Select first operator and get plans
        const selectedOperator = operators[0];
        log(`\n📍 Step 2: Selected operator: ${selectedOperator.name}`, 'cyan');
        const plans = await testGetPlans(selectedOperator.id, selectedOperator.name);
        if (!plans || plans.length === 0) {
            throw new Error('No plans found');
        }

        // Step 3: Select first plan
        const selectedPlan = plans[0];
        log(`\n📍 Step 3: Selected plan: ₹${selectedPlan.amount} - ${selectedPlan.description}`, 'cyan');

        // Step 4: Process payment
        log('\n📍 Step 4: Processing payment...', 'cyan');
        const payment = await testBillPayment(
            1, // userId
            selectedPlan.amount,
            selectedOperator.name,
            '08012345678' // account number
        );

        if (payment) {
            logSection('🎉 COMPLETE FLOW TEST SUCCESSFUL!');
            log('Summary:', 'green');
            log(`  • Operator: ${selectedOperator.name}`, 'green');
            log(`  • Plan: ${selectedPlan.description}`, 'green');
            log(`  • Amount: ₹${selectedPlan.amount}`, 'green');
            log(`  • Account: 08012345678`, 'green');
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
    log('║       BROADBAND FLOW API TEST - SmartPay Backend          ║', 'cyan');
    log('╚════════════════════════════════════════════════════════════╝', 'cyan');

    log(`\n🌐 API Base URL: ${API_BASE_URL}`, 'blue');
    log('⏰ Test started at: ' + new Date().toLocaleString(), 'blue');

    // Run individual tests
    const operators = await testGetOperators();

    if (operators && operators.length > 0) {
        // Test plans for first 2 operators
        await testGetPlans(operators[0].id, operators[0].name);
        if (operators[1]) {
            await testGetPlans(operators[1].id, operators[1].name);
        }

        // Test payment
        await testBillPayment(1, 699, 'JioFiber', '08012345678');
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
