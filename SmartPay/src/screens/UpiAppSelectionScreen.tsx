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
} from 'react-native';
import { ArrowLeft, Smartphone } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import APP_CONFIG from '../config';

interface UpiAppSelectionScreenProps {
    navigation: any;
    route: any;
}

export default function UpiAppSelectionScreen({ navigation, route }: UpiAppSelectionScreenProps) {
    const { colors } = useTheme();
    const { amount, userId } = route.params;
    const [loading, setLoading] = useState(false);
    const [selectedApp, setSelectedApp] = useState<string | null>(null);

    const upiApps = [
        {
            id: 'gpay',
            name: 'Google Pay',
            package: 'com.google.android.apps.nbu.paisa.user',
            upiScheme: 'gpay://upi/pay',
            color: '#4285F4',
        },
        {
            id: 'phonepe',
            name: 'PhonePe',
            package: 'com.phonepe.app',
            upiScheme: 'phonepe://pay',
            color: '#5F259F',
        },
        {
            id: 'paytm',
            name: 'Paytm',
            package: 'net.one97.paytm',
            upiScheme: 'paytmmp://pay',
            color: '#00BAF2',
        },
        {
            id: 'bhim',
            name: 'BHIM UPI',
            package: 'in.org.npci.upiapp',
            upiScheme: 'bhim://pay',
            color: '#D32F2F',
        },
        {
            id: 'amazonpay',
            name: 'Amazon Pay',
            package: 'in.amazon.mShop.android.shopping',
            upiScheme: 'amazonpay://pay',
            color: '#FF9900',
        },
        {
            id: 'whatsapp',
            name: 'WhatsApp Pay',
            package: 'com.whatsapp',
            upiScheme: 'whatsapp://pay',
            color: '#25D366',
        },
    ];

    const handleUpiAppSelect = async (app: typeof upiApps[0]) => {
        setSelectedApp(app.id);
        setLoading(true);

        try {
            // Format amount to 2 decimal places for UPI standard
            const formattedAmount = Number(amount).toFixed(2);

            // Get Config from centralized file
            const { merchantVpa, merchantName, currency } = APP_CONFIG.paymentConfig;

            const encodedName = encodeURIComponent(merchantName);
            const transactionNote = encodeURIComponent("Load Wallet");

            // Standard UPI URL format
            const upiUrl = `upi://pay?pa=${merchantVpa}&pn=${encodedName}&am=${formattedAmount}&cu=${currency}&tn=${transactionNote}`;

            // App Specific URL
            const appSpecificUrl = `${app.upiScheme}?pa=${merchantVpa}&pn=${encodedName}&am=${formattedAmount}&cu=${currency}&tn=${transactionNote}`;

            console.log(`Attempting to open: ${app.name}`);

            try {
                // Try opening specific app directly
                // We SKIP canOpenURL because on Android 11+ it requires manifest queries which are missing
                // Instead we just try to open it and catch the failure
                await Linking.openURL(appSpecificUrl);

                // If successful (promise didn't reject), show confirmation
                showConfirmationDialog(app.name);
            } catch (specificError) {
                console.log(`Failed to open specific app ${app.name}, falling back to generic UPI intent`);

                try {
                    // Fallback to generic UPI chooser
                    await Linking.openURL(upiUrl);
                    showConfirmationDialog("UPI App");
                } catch (genericError) {
                    console.error('Generic UPI Intent failed:', genericError);
                    Alert.alert(
                        'App Not Found',
                        `Could not launch ${app.name} or any compatible UPI app. Please ensure you have a UPI app installed.`
                    );
                    setLoading(false);
                    setSelectedApp(null);
                }
            }

        } catch (error) {
            console.error('Critical UPI Error:', error);
            Alert.alert('Error', 'An unexpected error occurred while launching payment.');
            setLoading(false);
            setSelectedApp(null);
        }
    };

    const showConfirmationDialog = (appName: string) => {
        // Show confirmation dialog after a delay to allow app switch
        setTimeout(() => {
            Alert.alert(
                'Payment Confirmation',
                `Did you complete the payment via ${appName}?`,
                [
                    {
                        text: 'No / Failed',
                        style: 'cancel',
                        onPress: () => {
                            setLoading(false);
                            setSelectedApp(null);
                        }
                    },
                    {
                        text: 'Yes, Paid',
                        onPress: () => handlePaymentSuccess()
                    }
                ]
            );
        }, 3000);
    };

    const handlePaymentSuccess = () => {
        Alert.alert(
            'Success! 🎉',
            `₹${amount} will be credited to your wallet shortly.`,
            [
                {
                    text: 'OK',
                    onPress: () => navigation.navigate('MainTabs', { screen: 'Home' })
                }
            ]
        );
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
                <Text style={[styles.headerTitle, { color: colors.text }]}>Choose UPI App</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Amount Summary */}
                <View style={[styles.summaryCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                    <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Amount to Pay</Text>
                    <Text style={[styles.summaryAmount, { color: colors.primary }]}>
                        ₹{parseInt(amount).toLocaleString('en-IN')}
                    </Text>
                    <View style={[styles.upiIdBadge, { backgroundColor: `${colors.primary}15` }]}>
                        <Text style={[styles.upiIdText, { color: colors.primary }]}>
                            UPI ID: smartpay@ybl
                        </Text>
                    </View>
                </View>

                {/* UPI Apps Grid */}
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Select Your UPI App</Text>

                <View style={styles.appsGrid}>
                    {upiApps.map((app) => (
                        <TouchableOpacity
                            key={app.id}
                            style={[
                                styles.appCard,
                                {
                                    backgroundColor: colors.card,
                                    borderColor: selectedApp === app.id ? app.color : colors.border,
                                    borderWidth: selectedApp === app.id ? 2 : 1,
                                }
                            ]}
                            onPress={() => handleUpiAppSelect(app)}
                            disabled={loading}
                        >
                            <View style={[styles.appIconContainer, { backgroundColor: `${app.color}15` }]}>
                                <Smartphone size={32} color={app.color} />
                            </View>
                            <Text style={[styles.appName, { color: colors.text }]} numberOfLines={2}>
                                {app.name}
                            </Text>
                            {loading && selectedApp === app.id && (
                                <View style={styles.loadingOverlay}>
                                    <ActivityIndicator size="small" color={app.color} />
                                </View>
                            )}
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Instructions */}
                <View style={[styles.instructionsCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.instructionsTitle, { color: colors.text }]}>
                        How it works
                    </Text>
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                        1. Select your preferred UPI app
                    </Text>
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                        2. App will open with payment details pre-filled
                    </Text>
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                        3. Enter your UPI PIN to complete payment
                    </Text>
                    <Text style={[styles.instructionText, { color: colors.textSecondary }]}>
                        4. Money will be added to your wallet instantly
                    </Text>
                </View>

                {/* Security Badge */}
                <View style={[styles.securityBadge, { backgroundColor: `${colors.primary}10` }]}>
                    <Text style={[styles.securityText, { color: colors.primary }]}>
                        🔒 Secure UPI Payment • NPCI Certified
                    </Text>
                </View>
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
        marginBottom: 12,
    },
    upiIdBadge: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
    },
    upiIdText: {
        fontSize: 13,
        fontWeight: '600',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    appsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 24,
    },
    appCard: {
        width: '48%',
        aspectRatio: 1,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        position: 'relative',
    },
    appIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    appName: {
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
    },
    loadingOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.3)',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    instructionsCard: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 24,
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    instructionText: {
        fontSize: 14,
        marginBottom: 8,
        paddingLeft: 8,
    },
    securityBadge: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 20,
    },
    securityText: {
        fontSize: 13,
        fontWeight: '600',
    },
});
