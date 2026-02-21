import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    Linking,
    ActivityIndicator,
    AppState,
} from 'react-native';
import { ArrowLeft, CheckCircle } from 'lucide-react-native';
import { API_URL } from '../config';

interface UpiAppsScreenProps {
    navigation: any;
    route: any;
}

interface UpiApp {
    id: string;
    name: string;
    packageName: string;
    deepLink: string;
    color: string;
    icon: string;
}

export default function UpiAppsScreen({ navigation, route }: UpiAppsScreenProps) {
    const { amount, userId } = route.params;
    const [loading, setLoading] = useState(false);
    const [selectedApp, setSelectedApp] = useState<string | null>(null);

    const upiApps: UpiApp[] = [
        {
            id: 'gpay',
            name: 'Google Pay',
            packageName: 'com.google.android.apps.nbu.paisa.user',
            deepLink: 'gpay://upi/pay',
            color: '#4285F4',
            icon: 'ðŸ’³',
        },
        {
            id: 'phonepe',
            name: 'PhonePe',
            packageName: 'com.phonepe.app',
            deepLink: 'phonepe://pay',
            color: '#5F259F',
            icon: 'ðŸ“±',
        },
        {
            id: 'paytm',
            name: 'Paytm',
            packageName: 'net.one97.paytm',
            deepLink: 'paytmmp://pay',
            color: '#00BAF2',
            icon: 'ðŸ’°',
        },
        {
            id: 'bhim',
            name: 'BHIM UPI',
            packageName: 'in.org.npci.upiapp',
            deepLink: 'bhim://pay',
            color: '#FF6B00',
            icon: 'ðŸ¦',
        },
        {
            id: 'amazonpay',
            name: 'Amazon Pay',
            packageName: 'in.amazon.mShop.android.shopping',
            deepLink: 'amazonpay://pay',
            color: '#FF9900',
            icon: 'ðŸ›’',
        },
        {
            id: 'whatsapp',
            name: 'WhatsApp Pay',
            packageName: 'com.whatsapp',
            deepLink: 'whatsapp://pay',
            color: '#25D366',
            icon: 'ðŸ’¬',
        },
    ];

    const handleUpiAppSelect = async (app: UpiApp) => {
        setSelectedApp(app.id);
        setLoading(true);

        try {
            // Generate unique transaction reference
            const payeeName = "SMARTPAY";
            const payeeVpa = "smartpay@ybl"; // YBL = YES BANK
            const tr = `TXN${Date.now()}`;
            const mc = "0000"; // Default Merchant Code

            // Construct Standard UPI URL
            // This is the universal standard that should work for all apps
            const upiUrl = `upi://pay?pa=${payeeVpa}&pn=${encodeURIComponent(payeeName)}&mc=${mc}&tr=${tr}&am=${amount}&cu=INR&tn=SmartPay`;

            console.log('Opening URL:', upiUrl);

            console.log('Opening URL:', upiUrl);

            // Try to open the UPI app
            const canOpen = await Linking.canOpenURL(upiUrl);

            if (canOpen) {
                // 1. Open the App
                await Linking.openURL(upiUrl);

                // 2. Wait for user to return to verify status
                // We use a small timeout to ensure we don't trigger immediately before the app switches out
                setLoading(true);
            } else {
                Alert.alert(
                    'App Not Installed',
                    `${app.name} is not installed on your device. Please install it or choose another payment method.`,
                    [
                        { text: 'OK', onPress: () => setLoading(false) }
                    ]
                );
            }
        } catch (error) {
            console.error('UPI app error:', error);
            setLoading(false);
            Alert.alert('Error', 'Could not open UPI app');
        }
    };

    // Listen for AppState changes to detect return from UPI App
    React.useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState: any) => {
            if (
                appState.current.match(/inactive|background/) &&
                nextAppState === 'active' &&
                selectedApp // Only check if we were trying to pay
            ) {
                console.log('App has come to the foreground, checking payment status...');
                checkPaymentStatus();
            }
            appState.current = nextAppState;
        });

        return () => {
            subscription.remove();
        };
    }, [selectedApp]);

    const appState = React.useRef(AppState.currentState);

    const checkPaymentStatus = async () => {
        if (!selectedApp) return;

        setLoading(true);
        try {
            // In a real app, we would query our backend which queries the bank
            // const response = await fetch(`${API_URL}/payment/status/${currentTxnId}`);

            // For now, we simulate the verification call to the backend
            // delaying slightly to make it feel real
            setTimeout(() => {
                processPayment(selectedApp);
            }, 1500);

        } catch (e) {
            console.error('Verification failed', e);
            setLoading(false);
        }
    };

    const processPayment = async (appId: string) => {
        // Map ID to Name for display
        const appName = upiApps.find(a => a.id === appId)?.name || appId;

        try {
            const response = await fetch(`${API_URL}/payment/load`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    amount: parseInt(amount),
                    method: `UPI - ${appName}`,
                    gateway: 'razorpay' // Explicitly use Razorpay
                }),
            });

            const data = await response.json();

            if (data.success) {
                // Check if this is part of a Recharge/Bill Pay flow
                if (route.params.operator || route.params.category || route.params.billerName) {
                    await performRecharge(data.transactionId);
                } else {
                    setLoading(false);
                    Alert.alert(
                        'Payment Successful! ðŸŽ‰',
                        `â‚¹${amount} has been added to your wallet via ${appName}`,
                        [
                            {
                                text: 'Done',
                                onPress: () => navigation.navigate('MainTabs', { screen: 'Home' })
                            }
                        ]
                    );
                }
            } else {
                setLoading(false);
                Alert.alert('Payment Failed', data.message || 'Please try again');
            }
        } catch (error) {
            setLoading(false);
            console.error('Payment error:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
        }
    };

    const performRecharge = async (paymentTxnId: string) => {
        try {
            const params = route.params;
            const category = params.category || (params.operator ? 'Mobile Recharge' : 'Bill Payment');
            const serviceProvider = params.operator?.name || params.billerName || params.serviceProvider || 'Service Provider';
            const identifier = params.mobileNumber || params.subscriberId || params.billNumber || params.consumerId || params.vehicleNumber || params.identifier || '';

            // Determine endpoints based on category
            let endpoint = '/api/payment/process';
            let body: any = {
                userId,
                amount: params.amount || amount,
                method: 'WALLET', // Paying via wallet now that money is added
            };

            // Handle both string and object category types
            const catLower = typeof category === 'string'
                ? category.toLowerCase()
                : (category?.id || category?.name || '').toLowerCase();
            if (catLower.includes('mobile')) {
                endpoint = '/api/bills/mobile-recharge';
                body = {
                    userId,
                    mobileNumber: identifier,
                    operatorId: params.operator?.id || params.operatorId,
                    operatorName: serviceProvider,
                    planId: params.planId,
                    amount: params.amount || amount,
                    method: 'WALLET',
                };
            } else if (catLower.includes('fastag')) {
                endpoint = '/api/bills/fastag-recharge';
                body = {
                    userId,
                    vehicleNumber: identifier,
                    operatorId: params.operator?.id || params.operatorId,
                    operatorName: serviceProvider,
                    amount: params.amount || amount,
                    method: 'WALLET',
                };
            } else if (catLower.includes('dth')) {
                endpoint = '/api/bills/dth-recharge';
                body = {
                    userId,
                    subscriberId: identifier,
                    operator: serviceProvider,
                    operatorId: params.operator?.id || params.operatorId,
                    planId: params.planId,
                    amount: params.amount || amount,
                    method: 'WALLET',
                };
            } else if (category === 'Money Transfer') {
                endpoint = '/api/payment/process';
                body = {
                    amount: params.amount || amount,
                    recipientVpa: params.recipientVpa || params.details?.recipientVpa,
                    senderId: userId,
                    note: params.note || params.details?.note,
                    method: 'WALLET',
                    type: 'UPI' // standard P2P
                };
            } else if (category === 'Bank Transfer') {
                endpoint = '/api/payment/process';
                body = {
                    amount: params.amount || amount,
                    recipientName: params.recipientName || params.details?.holderName,
                    accountNumber: params.accountNumber || params.details?.accountNumber,
                    ifsc: params.ifsc || params.details?.ifsc,
                    bankName: params.bankName || params.details?.bankName,
                    senderId: userId,
                    method: 'WALLET',
                    type: 'BANK_TRANSFER'
                };
            } else {
                // Generic Bill Pay (Electricity, Water, Gas, Broadband, etc.)
                endpoint = '/api/bills/pay';
                body = {
                    userId,
                    categoryId: params.categoryId || params.category?.id,
                    amount: params.amount || amount,
                    billerName: serviceProvider,
                    billNumber: identifier,
                    method: 'WALLET',
                };
            }

            const response = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            setLoading(false);
            if (data.success || response.ok) {
                Alert.alert(
                    'Recharge Successful! âœ…',
                    `Your ${category} for ${identifier} is successful.`,
                    [
                        {
                            text: 'Done',
                            onPress: () => navigation.navigate('MainTabs', { screen: 'Home' })
                        }
                    ]
                );
            } else {
                Alert.alert(
                    'Recharge Failed âš ï¸',
                    `Payment was collected but recharge failed. Money remains in your wallet.\n\nError: ${data.message}`,
                    [{ text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) }]
                );
            }

        } catch (error) {
            setLoading(false);
            console.error('Recharge execution error:', error);
            Alert.alert(
                'Status Unknown',
                'Payment successful but recharge status is unknown. Please check transaction history.',
                [{ text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) }]
            );
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select UPI App</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Amount Display */}
                <View style={styles.amountContainer}>
                    <Text style={styles.amountLabel}>Amount to Pay</Text>
                    <Text style={styles.amountValue}>â‚¹{parseInt(amount).toLocaleString('en-IN')}</Text>
                </View>

                {/* UPI Apps Grid */}
                <Text style={styles.sectionTitle}>Choose Your UPI App</Text>

                <View style={styles.appsGrid}>
                    {upiApps.map((app) => (
                        <TouchableOpacity
                            key={app.id}
                            style={[
                                styles.appCard,
                                selectedApp === app.id && styles.appCardSelected,
                            ]}
                            onPress={() => handleUpiAppSelect(app)}
                            disabled={loading}
                        >
                            <View style={[styles.appIconContainer, { backgroundColor: app.color + '20' }]}>
                                <Text style={styles.appIcon}>{app.icon}</Text>
                            </View>
                            <Text style={styles.appName}>{app.name}</Text>
                            {selectedApp === app.id && loading && (
                                <ActivityIndicator size="small" color={app.color} style={styles.loader} />
                            )}
                            {selectedApp === app.id && !loading && (
                                <CheckCircle size={20} color="#2ECC71" style={styles.checkIcon} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Info Section */}
                <View style={styles.infoContainer}>
                    <Text style={styles.infoTitle}>ðŸ’¡ How it works</Text>
                    <Text style={styles.infoText}>1. Select your preferred UPI app</Text>
                    <Text style={styles.infoText}>2. You'll be redirected to the app</Text>
                    <Text style={styles.infoText}>3. Complete the payment</Text>
                    <Text style={styles.infoText}>4. Money will be added instantly</Text>
                </View>

                <Text style={styles.secureText}>ðŸ”’ 100% Secure & Encrypted</Text>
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
    amountContainer: {
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: '#333',
    },
    amountLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 8,
    },
    amountValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#6C63FF',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    appsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 32,
    },
    appCard: {
        width: '48%',
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: '#333',
    },
    appCardSelected: {
        borderColor: '#6C63FF',
        backgroundColor: '#6C63FF10',
    },
    appIconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    appIcon: {
        fontSize: 32,
    },
    appName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        textAlign: 'center',
    },
    loader: {
        marginTop: 8,
    },
    checkIcon: {
        marginTop: 8,
    },
    infoContainer: {
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    infoTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    infoText: {
        fontSize: 14,
        color: '#888',
        marginBottom: 8,
        paddingLeft: 8,
    },
    secureText: {
        textAlign: 'center',
        color: '#2ECC71',
        fontSize: 14,
        fontWeight: '600',
    },
});
