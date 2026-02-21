import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { ArrowLeft, CreditCard, Wallet, Smartphone, Building2 } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { API_BASE_URL } from '../config';
import NetworkUtils from '../utils/networkUtils';
import RazorpayCheckout from 'react-native-razorpay';

interface OnlinePaymentMethodScreenProps {
    navigation: any;
    route: any;
}

export default function OnlinePaymentMethodScreen({ navigation, route }: OnlinePaymentMethodScreenProps) {
    const { colors } = useTheme();
    const { amount, userId, userProfile } = route.params;
    const [loading, setLoading] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null);

    const paymentMethods = [
        {
            id: 'card',
            title: 'Debit / Credit Card',
            subtitle: 'Visa, Mastercard, Rupay, Amex',
            icon: CreditCard,
            color: '#FF6B6B',
            bgColor: '#FF6B6B20',
        },
        {
            id: 'upi',
            title: 'UPI',
            subtitle: 'Google Pay, PhonePe, Paytm, BHIM',
            icon: Smartphone,
            color: '#4ECDC4',
            bgColor: '#4ECDC420',
        },
        {
            id: 'wallet',
            title: 'Wallets',
            subtitle: 'Paytm, PhonePe, Amazon Pay, Mobikwik',
            icon: Wallet,
            color: '#FFE66D',
            bgColor: '#FFE66D20',
        },
        {
            id: 'netbanking',
            title: 'Net Banking',
            subtitle: 'All major banks supported',
            icon: Building2,
            color: '#95E1D3',
            bgColor: '#95E1D320',
        },
    ];

    const handlePaymentMethodSelect = async (methodId: string) => {
        setSelectedMethod(methodId);
        setLoading(true);

        try {
            // Create Razorpay Order
            console.log('[OnlinePayment] Creating order for:', amount, 'Method:', methodId);
            const orderData = await NetworkUtils.apiRequest('/api/payment/razorpay/create-order', {
                method: 'POST',
                body: JSON.stringify({
                    amount: Number(amount),
                    currency: 'INR',
                    notes: {
                        userId,
                        type: 'wallet_load',
                        preferredMethod: methodId
                    }
                })
            });

            if (!orderData.success) {
                Alert.alert('Error', 'Failed to create payment order');
                setLoading(false);
                return;
            }

            // Configure Razorpay options based on selected method
            const options: any = {
                description: 'Load Money to Wallet',
                image: 'https://cdn-icons-png.flaticon.com/512/2169/2169862.png',
                currency: orderData.currency,
                key: orderData.key,
                amount: orderData.amount,
                name: 'SmartPay',
                order_id: orderData.orderId,
                prefill: {
                    email: userProfile?.email || 'user@example.com',
                    contact: userProfile?.phone || '9999999999',
                    name: userProfile?.name || 'User'
                },
                theme: { color: colors.primary || '#6C63FF' },
                retry: {
                    enabled: true,
                    max_count: 3
                },
            };

            // Set preferred method
            if (methodId === 'upi') {
                options.method = 'upi';
            } else if (methodId === 'card') {
                options.method = 'card';
            } else if (methodId === 'wallet') {
                options.method = 'wallet';
            } else if (methodId === 'netbanking') {
                options.method = 'netbanking';
            }

            // Open Razorpay
            RazorpayCheckout.open(options).then(async (data: any) => {
                // Verify Payment
                console.log('[OnlinePayment] Payment successful, verifying...');
                try {
                    const verifyData = await NetworkUtils.apiRequest('/api/payment/razorpay/verify', {
                        method: 'POST',
                        body: JSON.stringify({
                            ...data,
                            amount: Number(amount),
                            userId,
                            transactionData: { type: 'wallet_load', method: methodId }
                        })
                    });

                    if (verifyData.success) {
                        Alert.alert('Success', 'Money added to wallet successfully!', [
                            { text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Wallet' }) } // Redirect to Wallet to show balance
                        ]);
                    } else {
                        Alert.alert('Payment Verification Failed', verifyData.message || 'Verification failed');
                    }
                } catch (verifyError: any) {
                    console.error('[OnlinePayment] Verification error:', verifyError);
                    Alert.alert('Verification Error', verifyError.message || 'Could not verify payment');
                }
            }).catch((error: any) => {
                if (error.code === 'E_PICKER_CANCELLED') {
                    Alert.alert('Cancelled', 'Payment cancelled');
                } else {
                    console.error('[OnlinePayment] Razorpay Error:', error);
                    Alert.alert('Payment Failed', error.description || 'Something went wrong');
                }
            });

        } catch (error: any) {
            console.error('[OnlinePayment] Payment Error:', error);
            Alert.alert('Error', error.message || 'Could not initiate payment');
        } finally {
            setLoading(false);
            setSelectedMethod(null);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Choose Payment Method</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Amount Summary */}
                <View style={[styles.summaryCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Amount to Pay</Text>
                    <Text style={[styles.summaryAmount, { color: colors.primary }]}>
                        ₹{parseInt(amount).toLocaleString('en-IN')}
                    </Text>
                </View>

                {/* Payment Methods */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Payment Method</Text>

                {paymentMethods.map((method) => (
                    <TouchableOpacity
                        key={method.id}
                        style={[
                            styles.methodCard,
                            {
                                backgroundColor: colors.card,
                                borderColor: selectedMethod === method.id ? method.color : colors.border,
                                borderWidth: selectedMethod === method.id ? 2 : 1,
                            }
                        ]}
                        onPress={() => handlePaymentMethodSelect(method.id)}
                        disabled={loading}
                    >
                        <View style={[styles.methodIcon, { backgroundColor: method.bgColor }]}>
                            <method.icon size={28} color={method.color} />
                        </View>
                        <View style={styles.methodDetails}>
                            <Text style={[styles.methodTitle, { color: colors.text }]}>{method.title}</Text>
                            <Text style={[styles.methodSubtitle, { color: colors.textSecondary }]}>
                                {method.subtitle}
                            </Text>
                        </View>
                        {loading && selectedMethod === method.id && (
                            <ActivityIndicator size="small" color={method.color} />
                        )}
                    </TouchableOpacity>
                ))}

                {/* Security Badge */}
                <View style={[styles.securityBadge, { backgroundColor: `${colors.primary}10` }]}>
                    <Text style={[styles.securityText, { color: colors.primary }]}>
                        🔒 100% Secure Payment • SSL Encrypted
                    </Text>
                </View>

                {/* Powered By */}
                <Text style={[styles.poweredBy, { color: colors.textTertiary }]}>
                    Powered by Razorpay
                </Text>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 50,
        elevation: 4,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
    },
    summaryCard: {
        padding: 24,
        borderRadius: 20,
        alignItems: 'center',
        marginBottom: 32,
        elevation: 6,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    summaryLabel: {
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '500',
    },
    summaryAmount: {
        fontSize: 40,
        fontWeight: 'bold',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    methodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
        elevation: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    methodIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    methodDetails: {
        flex: 1,
    },
    methodTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    methodSubtitle: {
        fontSize: 13,
    },
    securityBadge: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 16,
    },
    securityText: {
        fontSize: 13,
        fontWeight: '600',
    },
    poweredBy: {
        textAlign: 'center',
        fontSize: 12,
        marginBottom: 20,
    },
});
