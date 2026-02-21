
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ActivityIndicator,
    TextInput,
    TouchableOpacity,
    Image,
    SafeAreaView
} from 'react-native';
import { ShieldCheck, Lock, Smartphone, Wifi, CheckCircle2 } from 'lucide-react-native';

interface PaymentGatewayScreenProps {
    navigation: any;
    route: any;
}

export default function PaymentGatewayScreen({ navigation, route }: PaymentGatewayScreenProps) {
    const { amount, method, userId, ...details } = route.params;
    const [step, setStep] = useState('init'); // init, processing, otp, success, failed
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(30);

    useEffect(() => {
        // Simulate initial handshake with gateway
        setTimeout(() => {
            setStep('otp');
        }, 2000);
    }, []);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (step === 'otp' && timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [step, timer]);

    const handleVerifyOtp = () => {
        setStep('processing');
        setTimeout(() => {
            // Success
            setStep('success');
            setTimeout(() => {
                // Navigate back with success param
                navigation.navigate('RechargePayment', {
                    ...route.params,
                    paymentSuccess: true,
                    transactionId: 'PG_' + Date.now()
                });
            }, 2000);
        }, 2000);
    };

    if (step === 'init' || step === 'processing') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContent}>
                    <ActivityIndicator size="large" color="#6C63FF" />
                    <Text style={styles.processingText}>
                        {step === 'init' ? 'Contacting Bank...' : 'Verifying Payment...'}
                    </Text>
                    <Text style={styles.secureText}>
                        <Lock size={14} color="#888" /> Secure 256-bit Encryption
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (step === 'success') {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.centerContent}>
                    <CheckCircle2 size={60} color="#4CAF50" />
                    <Text style={styles.successText}>Payment Approved</Text>
                    <Text style={styles.redirectText}>Redirecting to merchant...</Text>
                </View>
            </SafeAreaView>
        );
    }

    // OTP / 3D Secure Screen
    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.bankName}>Secure Bank Gateway</Text>
                <ShieldCheck size={24} color="#4CAF50" />
            </View>

            <View style={styles.card}>
                <View style={styles.merchantRow}>
                    <Text style={styles.label}>Merchant</Text>
                    <Text style={styles.value}>SmartPay Services</Text>
                </View>
                <View style={styles.merchantRow}>
                    <Text style={styles.label}>Amount</Text>
                    <Text style={styles.amountValue}>₹{amount}</Text>
                </View>
                <View style={styles.merchantRow}>
                    <Text style={styles.label}>Date</Text>
                    <Text style={styles.value}>{new Date().toLocaleString()}</Text>
                </View>

                <View style={styles.divider} />

                <Text style={styles.otpTitle}>Enter One Time Password (OTP)</Text>
                <Text style={styles.otpSubtitle}>
                    Sent to your registered mobile number ending with XX89
                </Text>

                <TextInput
                    style={styles.otpInput}
                    placeholder="Enter 6-digit OTP"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    maxLength={6}
                    value={otp}
                    onChangeText={setOtp}
                />

                <TouchableOpacity
                    style={[styles.payButton, otp.length !== 6 && styles.payButtonDisabled]}
                    onPress={handleVerifyOtp}
                    disabled={otp.length !== 6}
                >
                    <Text style={styles.payButtonText}>Submit</Text>
                </TouchableOpacity>

                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Resend OTP in {timer}s</Text>
                </View>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>
                    Do not press back or refresh the page.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F7',
    },
    centerContent: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    processingText: {
        marginTop: 20,
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    secureText: {
        marginTop: 10,
        fontSize: 12,
        color: '#888',
        flexDirection: 'row',
        alignItems: 'center',
    },
    successText: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 20,
        color: '#333',
    },
    redirectText: {
        marginTop: 10,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        backgroundColor: '#fff',
        elevation: 2,
    },
    bankName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    card: {
        backgroundColor: '#fff',
        margin: 20,
        padding: 20,
        borderRadius: 12,
        elevation: 3,
    },
    merchantRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    label: {
        color: '#666',
        fontSize: 14,
    },
    value: {
        fontWeight: '600',
        color: '#333',
        fontSize: 14,
    },
    amountValue: {
        fontWeight: 'bold',
        color: '#333',
        fontSize: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#eee',
        marginVertical: 15,
    },
    otpTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        color: '#333',
    },
    otpSubtitle: {
        fontSize: 12,
        color: '#666',
        marginBottom: 20,
        lineHeight: 18,
    },
    otpInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 15,
        fontSize: 18,
        letterSpacing: 2,
        textAlign: 'center',
        marginBottom: 20,
        color: '#333',
    },
    payButton: {
        backgroundColor: '#2196F3',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    payButtonDisabled: {
        backgroundColor: '#B0BEC5',
    },
    payButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    resendContainer: {
        alignItems: 'center',
        marginTop: 15,
    },
    resendText: {
        color: '#666',
        fontSize: 14,
    },
    footer: {
        padding: 20,
        alignItems: 'center',
    },
    footerText: {
        color: '#999',
        fontSize: 12,
    },
});
