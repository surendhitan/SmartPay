import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Image,
    Linking,
} from 'react-native';
import { ArrowLeft, Wallet, CreditCard, Smartphone, QrCode, Globe2 } from 'lucide-react-native';
import { API_URL, API_BASE_URL } from '../config';
import NetworkUtils from '../utils/networkUtils';
import RazorpayCheckout from 'react-native-razorpay';
import { useTheme } from '../context/ThemeContext';

interface LoadMoneyScreenProps {
    navigation: any;
    route: any;
}

export default function LoadMoneyScreen({ navigation, route }: LoadMoneyScreenProps) {
    const { colors } = useTheme();
    const [amount, setAmount] = useState('');
    const [showOptions, setShowOptions] = useState(false);
    const [loading, setLoading] = useState(false);
    const userId = route.params?.userId || 1;

    // User Profile
    const [userProfile, setUserProfile] = useState<{ email: string, phone: string, name: string } | null>(null);

    React.useEffect(() => {
        fetchUserProfile();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/auth/user/${userId}`);
            const data = await res.json();
            if (data.success) {
                setUserProfile({
                    email: data.user.email,
                    phone: data.user.phoneNumber,
                    name: data.user.fullName
                });
            }
        } catch (error) {
            console.error('Failed to fetch profile', error);
        }
    };

    const handleAmountChange = (text: string) => {
        // Only allow numbers
        if (/^\d*$/.test(text)) {
            setAmount(text);
        }
    };

    const handleAddMoney = () => {
        if (!amount || parseInt(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount to load.');
            return;
        }
        setShowOptions(true);
    };

    const handleRazorpayPayment = async () => {
        setLoading(true);
        try {
            // 1. Create Order
            console.log('[LoadMoney] Creating order for:', amount);
            const orderData = await NetworkUtils.apiRequest('/api/payment/razorpay/create-order', {
                method: 'POST',
                body: JSON.stringify({
                    amount: Number(amount),
                    currency: 'INR',
                    notes: {
                        userId,
                        type: 'wallet_load'
                    }
                })
            });

            if (!orderData.success) {
                Alert.alert('Error', 'Failed to create payment order');
                setLoading(false);
                return;
            }

            // 2. Open Razorpay
            const options = {
                description: 'Load Money to Wallet',
                image: 'https://cdn-icons-png.flaticon.com/512/2169/2169862.png',
                currency: orderData.currency,
                key: orderData.key,
                amount: orderData.amount, // in paise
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
                }
            };

            RazorpayCheckout.open(options).then(async (data: any) => {
                // 3. Verify
                console.log('[LoadMoney] Payment successful, verifying...');
                try {
                    const verifyData = await NetworkUtils.apiRequest('/api/payment/razorpay/verify', {
                        method: 'POST',
                        body: JSON.stringify({
                            ...data,
                            amount: Number(amount),
                            userId,
                            transactionData: { type: 'wallet_load' }
                        })
                    });

                    if (verifyData.success) {
                        Alert.alert('Success', 'Money added to wallet successfully!', [
                            { text: 'OK', onPress: () => navigation.goBack() }
                        ]);
                    } else {
                        Alert.alert('Payment Verification Failed', verifyData.message || 'Verification failed');
                    }
                } catch (verifyError: any) {
                    console.error('[LoadMoney] Verification error:', verifyError);
                    Alert.alert('Verification Error', verifyError.message || 'Could not verify payment');
                }
            }).catch((error: any) => {
                if (error.code === 'E_PICKER_CANCELLED') {
                    Alert.alert('Cancelled', 'Payment cancelled');
                } else {
                    console.error('[LoadMoney] Razorpay Error:', error);
                    Alert.alert('Payment Failed', error.description || 'Something went wrong');
                }
            });

        } catch (error: any) {
            console.error('[LoadMoney] Error:', error);
            Alert.alert('Error', error.message || 'Could not initiate payment');
        } finally {
            setLoading(false);
        }
    };

    const handleUpiIntent = async () => {
        if (!amount || parseInt(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount');
            return;
        }

        const upiUrl = `upi://pay?pa=smartpay@upi&pn=SmartPay%20Business&am=${amount}&cu=INR&tn=Load%20Wallet`;

        try {
            const canOpen = await Linking.canOpenURL(upiUrl);
            if (canOpen) {
                await Linking.openURL(upiUrl);
            } else {
                // Fallback for simulators or no apps
                Alert.alert('No UPI App Found', 'Could not launch GPay or PhonePe directly.');
            }
        } catch (error) {
            console.error('UPI Intent Error:', error);
            Alert.alert('Error', 'Failed to launch UPI app');
        }
    };

    const handlePaymentOption = (option: string) => {
        switch (option) {
            case 'Online':
                // Navigate to Online Payment Method Selection Screen
                navigation.navigate('OnlinePaymentMethod', {
                    amount,
                    userId,
                    userProfile
                });
                break;
            case 'UPI':
                // Navigate to UPI App Selection Screen
                navigation.navigate('UpiAppSelection', {
                    amount,
                    userId
                });
                break;
            case 'QR Code':
                navigation.navigate('QRCode', { amount, userId });
                break;
            default:
                Alert.alert('Error', 'Invalid payment method');
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => {
                        if (showOptions) {
                            setShowOptions(false);
                        } else {
                            navigation.goBack();
                        }
                    }}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Load Wallet</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {!showOptions ? (
                    <>
                        <View style={styles.balanceContainer}>
                            <Text style={styles.currentBalanceLabel}>Current Balance</Text>
                            <Text style={styles.currentBalanceValue}>₹{route.params?.currentBalance?.toLocaleString('en-IN') || '0'}</Text>
                        </View>

                        <Text style={styles.label}>Enter Amount</Text>
                        <View style={styles.inputContainer}>
                            <Text style={styles.currencySymbol}>₹</Text>
                            <TextInput
                                style={styles.input}
                                value={amount}
                                onChangeText={handleAmountChange}
                                placeholder="0"
                                placeholderTextColor="#555"
                                keyboardType="numeric"
                                autoFocus
                            />
                        </View>

                        <View style={styles.presetsContainer}>
                            {['100', '500', '1000', '2000'].map((preset) => (
                                <TouchableOpacity
                                    key={preset}
                                    style={styles.presetButton}
                                    onPress={() => setAmount(preset)}
                                >
                                    <Text style={styles.presetText}>+₹{preset}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity style={styles.proceedButton} onPress={handleAddMoney}>
                            <Text style={styles.proceedButtonText}>Proceed to Pay</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <View style={styles.summaryContainer}>
                            <Text style={styles.summaryLabel}>Amount to Load</Text>
                            <Text style={styles.summaryAmount}>₹{parseInt(amount).toLocaleString('en-IN')}</Text>
                        </View>

                        <Text style={styles.sectionTitle}>Select Payment Method</Text>

                        {/* Online Payment (Razorpay) */}
                        <TouchableOpacity
                            style={styles.optionCard}
                            onPress={() => handlePaymentOption('Online')}
                            disabled={loading}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: '#6C63FF20' }]}>
                                <Globe2 size={24} color="#6C63FF" />
                            </View>
                            <View style={styles.optionDetails}>
                                <Text style={styles.optionTitle}>{loading ? 'Initializing...' : 'Online Payment'}</Text>
                                <Text style={styles.optionSubtitle}>UPI, Cards, Wallets (Paytm, GPay)</Text>
                            </View>
                        </TouchableOpacity>

                        {/* UPI Apps (Direct) */}
                        <TouchableOpacity
                            style={styles.optionCard}
                            onPress={() => handlePaymentOption('UPI')}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: '#E91E6320' }]}>
                                <Smartphone size={24} color="#E91E63" />
                            </View>
                            <View style={styles.optionDetails}>
                                <Text style={styles.optionTitle}>Pay via UPI App</Text>
                                <Text style={styles.optionSubtitle}>GPay, PhonePe, Paytm, BHIM</Text>
                            </View>
                        </TouchableOpacity>

                        {/* Offline / Other Modes */}
                        <TouchableOpacity
                            style={styles.optionCard}
                            onPress={() => handlePaymentOption('QR Code')}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: '#2ECC7120' }]}>
                                <QrCode size={24} color="#2ECC71" />
                            </View>
                            <View style={styles.optionDetails}>
                                <Text style={styles.optionTitle}>Show QR Code</Text>
                                <Text style={styles.optionSubtitle}>Scan to Pay</Text>
                            </View>
                        </TouchableOpacity>

                        <Text style={styles.secureText}>
                            🔒 100% Secure Payments
                        </Text>
                        <Text style={styles.bankingPartnerText}>
                            Banking Partner: YES BANK
                        </Text>
                    </>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#1E1E1E',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        padding: 24,
    },
    balanceContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    currentBalanceLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 4,
    },
    currentBalanceValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    label: {
        fontSize: 16,
        color: '#fff',
        marginBottom: 12,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    currencySymbol: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        height: 50,
    },
    presetsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    presetButton: {
        backgroundColor: '#1E1E1E',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    presetText: {
        color: '#6C63FF',
        fontWeight: '600',
    },
    proceedButton: {
        backgroundColor: '#6C63FF',
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
    },
    proceedButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    summaryContainer: {
        alignItems: 'center',
        marginBottom: 40,
        padding: 24,
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 8,
    },
    summaryAmount: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    optionDetails: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    optionSubtitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    secureText: {
        textAlign: 'center',
        color: '#888',
        fontSize: 12,
        marginTop: 20,
    },
    bankingPartnerText: {
        textAlign: 'center',
        color: '#6C63FF',
        fontSize: 10,
        marginTop: 8,
        fontWeight: 'bold',
        opacity: 0.8
    }
});
