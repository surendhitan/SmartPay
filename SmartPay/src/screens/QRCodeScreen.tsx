import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Share,
    Platform,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { ArrowLeft, Download, Share2 } from 'lucide-react-native';
import APP_CONFIG, { API_URL } from '../config';

interface QRCodeScreenProps {
    navigation: any;
    route: any;
}

export default function QRCodeScreen({ navigation, route }: QRCodeScreenProps) {
    const { amount: paramAmount, userId } = route.params;
    const amount = paramAmount || '0';
    const [qrValue, setQrValue] = useState('');
    const [loading, setLoading] = useState(true);
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'success'>('pending');

    useEffect(() => {
        generateQRCode();
    }, []);

    const generateQRCode = async () => {
        try {
            // Fetch Real-Time QR from Backend
            const response = await fetch(`${API_URL}/payment/qr/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    amount: parseInt(amount)
                }),
            });

            const data = await response.json();

            if (data.success && data.qrString) {
                setQrValue(data.qrString);
            } else {
                // Fallback to local generation if backend fails
                const { merchantVpa, merchantName, currency } = APP_CONFIG.paymentConfig;
                const encodedName = encodeURIComponent(merchantName);

                const upiString = `upi://pay?pa=${merchantVpa}&pn=${encodedName}&am=${amount}&cu=${currency}&tn=Load%20Wallet`;
                setQrValue(upiString);
            }
        } catch (error) {
            console.error('QR Generate Error:', error);
            // Fallback
            const { merchantVpa, merchantName, currency } = APP_CONFIG.paymentConfig;
            const encodedName = encodeURIComponent(merchantName);
            const upiString = `upi://pay?pa=${merchantVpa}&pn=${encodedName}&am=${amount}&cu=${currency}`;
            setQrValue(upiString);
        } finally {
            setLoading(false);

            // Allow manual "I've Paid" check (no auto-timeout for real payments usually, but keeping it simple)
            // setTimeout(() => handlePaymentComplete(), 15000); // Optional: Removed auto-complete for real flow
        }
    };

    const handlePaymentComplete = async () => {
        setPaymentStatus('processing');

        try {
            const response = await fetch(`${API_URL}/payment/load`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    amount: parseInt(amount),
                    method: 'QR Code',
                }),
            });

            const data = await response.json();

            if (data.success) {
                setPaymentStatus('success');
                setTimeout(() => {
                    Alert.alert(
                        'Payment Successful! ðŸŽ‰',
                        `â‚¹${amount} has been added to your wallet`,
                        [
                            {
                                text: 'Done',
                                onPress: () => navigation.navigate('MainTabs', { screen: 'Home' })
                            }
                        ]
                    );
                }, 1000);
            } else {
                Alert.alert('Payment Failed', data.message || 'Please try again');
                setPaymentStatus('pending');
            }
        } catch (error) {
            console.error('Payment error:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
            setPaymentStatus('pending');
        }
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Pay â‚¹${amount} to SMARTPAY\nUPI ID: smartpay@ybl`,
            });
        } catch (error) {
            console.error('Share error:', error);
        }
    };

    const handleManualConfirm = () => {
        Alert.alert(
            'Confirm Payment',
            'Have you completed the payment by scanning this QR code?',
            [
                { text: 'Not Yet', style: 'cancel' },
                { text: 'Yes, Paid', onPress: handlePaymentComplete }
            ]
        );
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
                <Text style={styles.headerTitle}>Scan QR Code</Text>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.content}>
                {/* Amount Display */}
                <View style={styles.amountContainer}>
                    <Text style={styles.amountLabel}>Amount to Pay</Text>
                    <Text style={styles.amountValue}>â‚¹{parseInt(amount).toLocaleString('en-IN')}</Text>
                </View>

                {/* QR Code */}
                <View style={styles.qrContainer}>
                    {loading ? (
                        <ActivityIndicator size="large" color="#6C63FF" />
                    ) : (
                        <>
                            <View style={styles.qrCodeWrapper}>
                                {/* Real-time QR Code */}
                                <QRCode
                                    value={qrValue || 'https://smartpay.tecxy.in'}
                                    size={250}
                                    color="black"
                                    backgroundColor="white"
                                    logo={{ uri: 'https://cdn-icons-png.flaticon.com/512/2169/2169862.png' }}
                                    logoSize={40}
                                    logoBackgroundColor='white'
                                    logoMargin={2}
                                />
                            </View>

                            {paymentStatus === 'success' && (
                                <View style={styles.successOverlay}>
                                    <Text style={styles.successText}>âœ“</Text>
                                </View>
                            )}
                        </>
                    )}
                </View>

                {/* Status */}
                {paymentStatus === 'processing' && (
                    <View style={styles.statusContainer}>
                        <ActivityIndicator size="small" color="#6C63FF" />
                        <Text style={styles.statusText}>Processing payment...</Text>
                    </View>
                )}

                {paymentStatus === 'success' && (
                    <View style={styles.statusContainer}>
                        <Text style={styles.successStatusText}>Payment Successful! ðŸŽ‰</Text>
                    </View>
                )}

                {/* Instructions */}
                <View style={styles.instructionsContainer}>
                    <Text style={styles.instructionsTitle}>How to Pay</Text>
                    <Text style={styles.instructionText}>1. Open any UPI app (GPay, PhonePe, Paytm, etc.)</Text>
                    <Text style={styles.instructionText}>2. Tap on "Scan QR Code"</Text>
                    <Text style={styles.instructionText}>3. Scan this QR code</Text>
                    <Text style={styles.instructionText}>4. Verify amount and complete payment</Text>
                </View>

                {/* UPI ID */}
                <View style={styles.upiContainer}>
                    <Text style={styles.upiLabel}>UPI ID</Text>
                    <Text style={styles.upiValue}>smartpay@ybl</Text>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsContainer}>
                    <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
                        <Share2 size={20} color="#6C63FF" />
                        <Text style={styles.actionButtonText}>Share</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionButton, styles.primaryActionButton]}
                        onPress={handleManualConfirm}
                        disabled={paymentStatus !== 'pending'}
                    >
                        <Text style={styles.primaryActionButtonText}>I've Paid</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.secureText}>ðŸ”’ Secure Payment Gateway</Text>
            </View>
        </View >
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
        flex: 1,
        padding: 24,
    },
    amountContainer: {
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    amountLabel: {
        fontSize: 14,
        color: '#888',
        marginBottom: 4,
    },
    amountValue: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#6C63FF',
    },
    qrContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 24,
        position: 'relative',
    },
    qrCodeWrapper: {
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 20,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    successOverlay: {
        position: 'absolute',
        width: 290,
        height: 290,
        backgroundColor: 'rgba(46, 204, 113, 0.9)',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    successText: {
        fontSize: 80,
        color: '#fff',
        fontWeight: 'bold',
    },
    statusContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        gap: 10,
    },
    statusText: {
        fontSize: 14,
        color: '#888',
    },
    successStatusText: {
        fontSize: 16,
        color: '#2ECC71',
        fontWeight: '600',
    },
    instructionsContainer: {
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    instructionsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    instructionText: {
        fontSize: 14,
        color: '#888',
        marginBottom: 8,
        paddingLeft: 8,
    },
    upiContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    upiLabel: {
        fontSize: 14,
        color: '#888',
    },
    upiValue: {
        fontSize: 14,
        color: '#6C63FF',
        fontWeight: '600',
    },
    actionsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    actionButtonText: {
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: '600',
    },
    primaryActionButton: {
        backgroundColor: '#6C63FF',
        borderColor: '#6C63FF',
    },
    primaryActionButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    secureText: {
        textAlign: 'center',
        color: '#2ECC71',
        fontSize: 14,
        fontWeight: '600',
    },
    qrPlaceholder: {
        width: 250,
        height: 250,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
    },
    qrIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    qrText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    qrAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#6C63FF',
        marginBottom: 12,
    },
    qrNote: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
});
