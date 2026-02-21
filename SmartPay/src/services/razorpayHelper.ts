/**
 * Razorpay Payment Integration Helper
 * Quick reference for integrating Razorpay payments in any screen
 */

import { processRazorpayPayment, RazorpayPaymentMethod } from '../services/razorpayService';

/**
 * QUICK INTEGRATION GUIDE
 * =======================
 * 
 * Step 1: Import the service
 * import { processRazorpayPayment, RazorpayPaymentMethod } from '../services/razorpayService';
 * 
 * Step 2: Call the payment function
 * See examples below
 */

// ============================================================================
// EXAMPLE 1: Wallet Load
// ============================================================================
export async function exampleWalletLoad(userId: number, amount: number) {
    const result = await processRazorpayPayment(
        {
            userId,
            amount,
            purpose: 'wallet_load',
            metadata: {
                type: 'wallet',
            },
        },
        {
            name: 'John Doe',
            email: 'john@example.com',
            contact: '9999999999',
        },
        RazorpayPaymentMethod.UPI,
        (status, message) => {
            console.log(`Status: ${status}, Message: ${message}`);
        }
    );

    if (result.success) {
        console.log('Payment successful!', result.transactionId);
    } else {
        console.error('Payment failed:', result.message);
    }
}

// ============================================================================
// EXAMPLE 2: Bill Payment (Electricity)
// ============================================================================
export async function exampleElectricityBillPayment(
    userId: number,
    amount: number,
    billerName: string,
    billNumber: string
) {
    const result = await processRazorpayPayment(
        {
            userId,
            amount,
            purpose: 'bill_payment',
            metadata: {
                category: 'electricity',
                billerName,
                billNumber,
            },
        },
        {
            name: 'John Doe',
            email: 'john@example.com',
            contact: '9999999999',
        },
        RazorpayPaymentMethod.CARD
    );

    return result;
}

// ============================================================================
// EXAMPLE 3: Mobile Recharge
// ============================================================================
export async function exampleMobileRecharge(
    userId: number,
    amount: number,
    phoneNumber: string,
    operator: string
) {
    const result = await processRazorpayPayment(
        {
            userId,
            amount,
            purpose: 'recharge',
            metadata: {
                phoneNumber,
                operator,
                type: 'mobile',
            },
        },
        {
            name: 'John Doe',
            email: 'john@example.com',
            contact: phoneNumber,
        },
        RazorpayPaymentMethod.UPI
    );

    return result;
}

// ============================================================================
// EXAMPLE 4: DTH Recharge
// ============================================================================
export async function exampleDTHRecharge(
    userId: number,
    amount: number,
    subscriberId: string,
    operator: string
) {
    const result = await processRazorpayPayment(
        {
            userId,
            amount,
            purpose: 'recharge',
            metadata: {
                subscriberId,
                operator,
                type: 'dth',
            },
        },
        {
            name: 'John Doe',
            email: 'john@example.com',
            contact: '9999999999',
        },
        RazorpayPaymentMethod.NETBANKING
    );

    return result;
}

// ============================================================================
// EXAMPLE 5: Using Navigation to RazorpayPaymentScreen
// ============================================================================
export function navigateToRazorpayPayment(navigation: any, params: {
    userId: number;
    amount: number;
    purpose: string;
    metadata?: any;
    userName: string;
    userEmail: string;
    userContact: string;
}) {
    navigation.navigate('RazorpayPayment', params);
}

// Usage:
// navigateToRazorpayPayment(navigation, {
//     userId: 1,
//     amount: 1000,
//     purpose: 'wallet_load',
//     userName: 'John Doe',
//     userEmail: 'john@example.com',
//     userContact: '9999999999'
// });

// ============================================================================
// EXAMPLE 6: Complete Integration in a Screen Component
// ============================================================================

/*
EXAMPLE COMPONENT CODE:

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { processRazorpayPayment, RazorpayPaymentMethod } from '../services/razorpayService';

export default function MyPaymentScreen({ route, navigation }) {
    const { userId, amount, purpose } = route.params;
    const [processing, setProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');

    const handlePayment = async () => {
        setProcessing(true);

        const result = await processRazorpayPayment(
            {
                userId,
                amount,
                purpose,
                metadata: {},
            },
            {
                name: 'User Name',
                email: 'user@example.com',
                contact: '9999999999',
            },
            RazorpayPaymentMethod.UPI,
            (status, message) => {
                setStatusMessage(message);
            }
        );

        setProcessing(false);

        if (result.success) {
            Alert.alert('Success', 'Payment completed successfully!');
            navigation.goBack();
        } else {
            Alert.alert('Failed', result.message);
        }
    };

    return (
        <View>
            <Text>Amount: ₹{amount}</Text>
            <TouchableOpacity onPress={handlePayment} disabled={processing}>
                <Text>{processing ? 'Processing...' : 'Pay Now'}</Text>
            </TouchableOpacity>
            {statusMessage && <Text>{statusMessage}</Text>}
        </View>
    );
}
*/

// ============================================================================
// PAYMENT METHOD OPTIONS
// ============================================================================

export const PAYMENT_METHODS = {
    UPI: RazorpayPaymentMethod.UPI,           // For UPI payments
    CARD: RazorpayPaymentMethod.CARD,         // For Card payments
    NETBANKING: RazorpayPaymentMethod.NETBANKING, // For Net Banking
    WALLET: RazorpayPaymentMethod.WALLET,     // For Wallet payments
};

// ============================================================================
// COMMON PAYMENT PURPOSES
// ============================================================================

export const PAYMENT_PURPOSES = {
    WALLET_LOAD: 'wallet_load',
    BILL_PAYMENT: 'bill_payment',
    RECHARGE: 'recharge',
    P2P_TRANSFER: 'p2p_transfer',
    LOAN_REPAYMENT: 'loan_repayment',
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Format amount for display
 */
export function formatAmount(amount: number): string {
    return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Validate payment amount
 */
export function validateAmount(amount: number): { valid: boolean; message?: string } {
    if (amount <= 0) {
        return { valid: false, message: 'Amount must be greater than 0' };
    }
    if (amount < 10) {
        return { valid: false, message: 'Minimum amount is ₹10' };
    }
    if (amount > 100000) {
        return { valid: false, message: 'Maximum amount is ₹1,00,000' };
    }
    return { valid: true };
}

/**
 * Get user details from AsyncStorage or API
 */
export async function getUserDetails(userId: number): Promise<{
    name: string;
    email: string;
    contact: string;
}> {
    // Implement your logic to fetch user details
    // This is a placeholder
    return {
        name: 'User Name',
        email: 'user@example.com',
        contact: '9999999999',
    };
}

// ============================================================================
// ERROR HANDLING
// ============================================================================

export function handlePaymentError(error: any): string {
    if (error.code === 0) {
        return 'Payment cancelled by user';
    }
    if (error.message?.includes('network')) {
        return 'Network error. Please check your connection';
    }
    if (error.message?.includes('timeout')) {
        return 'Request timeout. Please try again';
    }
    return error.message || 'Payment failed. Please try again';
}

// ============================================================================
// QUICK CHECKLIST FOR INTEGRATION
// ============================================================================

/*
✅ INTEGRATION CHECKLIST:

1. Import the service:
   import { processRazorpayPayment, RazorpayPaymentMethod } from '../services/razorpayService';

2. Prepare payment request:
   - userId (number)
   - amount (number)
   - purpose (string)
   - metadata (object, optional)

3. Prepare user details:
   - name (string)
   - email (string)
   - contact (string)

4. Choose payment method:
   - RazorpayPaymentMethod.UPI
   - RazorpayPaymentMethod.CARD
   - RazorpayPaymentMethod.NETBANKING
   - RazorpayPaymentMethod.WALLET

5. Call processRazorpayPayment()

6. Handle success/failure

7. Update UI accordingly

8. Navigate back or show confirmation
*/

export default {
    exampleWalletLoad,
    exampleElectricityBillPayment,
    exampleMobileRecharge,
    exampleDTHRecharge,
    navigateToRazorpayPayment,
    PAYMENT_METHODS,
    PAYMENT_PURPOSES,
    formatAmount,
    validateAmount,
    getUserDetails,
    handlePaymentError,
};
