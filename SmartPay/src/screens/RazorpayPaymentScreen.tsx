import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    ScrollView,
    SafeAreaView,
    Modal,
} from 'react-native';
import {
    CreditCard,
    Smartphone,
    Building2,
    Wallet,
    CheckCircle2,
    XCircle,
    Loader,
    ShieldCheck,
    ArrowLeft,
} from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import {
    processRazorpayPayment,
    RazorpayPaymentMethod,
    PaymentStatus,
    PaymentRequest,
} from '../services/razorpayService';

interface RazorpayPaymentScreenProps {
    navigation: any;
    route: any;
}

export default function RazorpayPaymentScreen({ navigation, route }: RazorpayPaymentScreenProps) {
    const { colors } = useTheme();
    const {
        amount,
        userId,
        purpose,
        metadata,
        userName,
        userEmail,
        userContact,
    } = route.params;

    const [selectedMethod, setSelectedMethod] = useState<RazorpayPaymentMethod | null>(null);
    const [processing, setProcessing] = useState(false);
    const [statusMessage, setStatusMessage] = useState('');
    const [currentStep, setCurrentStep] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [showFailureModal, setShowFailureModal] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    const paymentMethods = [
        {
            id: RazorpayPaymentMethod.UPI,
            name: 'UPI',
            icon: Smartphone,
            description: 'Pay using any UPI app',
            color: '#4CAF50',
        },
        {
            id: RazorpayPaymentMethod.CARD,
            name: 'Card',
            icon: CreditCard,
            description: 'Debit/Credit Card',
            color: '#2196F3',
        },
        {
            id: RazorpayPaymentMethod.NETBANKING,
            name: 'Net Banking',
            icon: Building2,
            description: 'Pay via Internet Banking',
            color: '#FF9800',
        },
        {
            id: RazorpayPaymentMethod.WALLET,
            name: 'Wallet',
            icon: Wallet,
            description: 'Paytm, PhonePe, etc.',
            color: '#9C27B0',
        },
    ];

    const handlePayment = async () => {
        if (!selectedMethod) {
            Alert.alert('Select Payment Method', 'Please select a payment method to continue');
            return;
        }

        setProcessing(true);
        setErrorMessage('');

        const paymentRequest: PaymentRequest = {
            userId,
            amount,
            purpose,
            metadata,
        };

        const userDetails = {
            name: userName || 'SmartPay User',
            email: userEmail || 'user@smartpay.com',
            contact: userContact || '9999999999',
        };

        try {
            const result = await processRazorpayPayment(
                paymentRequest,
                userDetails,
                selectedMethod,
                (status, message) => {
                    setCurrentStep(status);
                    setStatusMessage(message);
                }
            );

            setProcessing(false);

            if (result.success) {
                setTransactionId(result.transactionId || result.razorpay_payment_id || '');
                setShowSuccessModal(true);

                // Navigate back after 3 seconds
                setTimeout(() => {
                    setShowSuccessModal(false);
                    navigation.goBack();
                }, 3000);
            } else {
                setErrorMessage(result.message);
                setShowFailureModal(true);
            }
        } catch (error: any) {
            setProcessing(false);
            setErrorMessage(error.message || 'Payment failed');
            setShowFailureModal(true);
        }
    };

    const handleRetry = () => {
        setShowFailureModal(false);
        setSelectedMethod(null);
        setErrorMessage('');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Razorpay Payment</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Amount Card */}
                <View style={[styles.amountCard, { backgroundColor: colors.card }]}>
                    <Text style={[styles.amountLabel, { color: colors.textSecondary }]}>
                        Amount to Pay
                    </Text>
                    <Text style={[styles.amountValue, { color: colors.primary }]}>
                        ₹{amount.toFixed(2)}
                    </Text>
                    <View style={styles.secureRow}>
                        <ShieldCheck size={16} color="#4CAF50" />
                        <Text style={[styles.secureText, { color: colors.textSecondary }]}>
                            Secured by Razorpay
                        </Text>
                    </View>
                </View>

                {/* Payment Methods */}
                <View style={styles.methodsSection}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        Select Payment Method
                    </Text>

                    {paymentMethods.map((method) => {
                        const Icon = method.icon;
                        const isSelected = selectedMethod === method.id;

                        return (
                            <TouchableOpacity
                                key={method.id}
                                style={[
                                    styles.methodCard,
                                    { backgroundColor: colors.card, borderColor: colors.border },
                                    isSelected && {
                                        borderColor: colors.primary,
                                        borderWidth: 2,
                                    },
                                ]}
                                onPress={() => setSelectedMethod(method.id)}
                                disabled={processing}
                            >
                                <View
                                    style={[
                                        styles.methodIcon,
                                        { backgroundColor: method.color + '20' },
                                    ]}
                                >
                                    <Icon size={24} color={method.color} />
                                </View>
                                <View style={styles.methodInfo}>
                                    <Text style={[styles.methodName, { color: colors.text }]}>
                                        {method.name}
                                    </Text>
                                    <Text
                                        style={[styles.methodDescription, { color: colors.textSecondary }]}
                                    >
                                        {method.description}
                                    </Text>
                                </View>
                                <View
                                    style={[
                                        styles.radioButton,
                                        { borderColor: colors.border },
                                        isSelected && {
                                            backgroundColor: colors.primary,
                                            borderColor: colors.primary,
                                        },
                                    ]}
                                >
                                    {isSelected && <View style={styles.radioInner} />}
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Processing Status */}
                {processing && (
                    <View style={[styles.statusCard, { backgroundColor: colors.card }]}>
                        <Loader size={24} color={colors.primary} />
                        <Text style={[styles.statusText, { color: colors.text }]}>
                            {statusMessage || 'Processing payment...'}
                        </Text>
                        <Text style={[styles.stepText, { color: colors.textSecondary }]}>
                            Step: {currentStep}
                        </Text>
                    </View>
                )}

                {/* Error Message */}
                {errorMessage && !processing && (
                    <View style={styles.errorCard}>
                        <XCircle size={20} color="#F44336" />
                        <Text style={styles.errorText}>{errorMessage}</Text>
                    </View>
                )}
            </ScrollView>

            {/* Pay Button */}
            <View style={[styles.footer, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                    style={[
                        styles.payButton,
                        { backgroundColor: colors.primary },
                        (!selectedMethod || processing) && styles.payButtonDisabled,
                    ]}
                    onPress={handlePayment}
                    disabled={!selectedMethod || processing}
                >
                    {processing ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.payButtonText}>Pay ₹{amount.toFixed(2)}</Text>
                    )}
                </TouchableOpacity>
            </View>

            {/* Success Modal */}
            <Modal visible={showSuccessModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                        <CheckCircle2 size={60} color="#4CAF50" />
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Payment Successful!
                        </Text>
                        <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
                            Your payment has been processed successfully
                        </Text>
                        {transactionId && (
                            <Text style={[styles.transactionId, { color: colors.textSecondary }]}>
                                Transaction ID: {transactionId}
                            </Text>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Failure Modal */}
            <Modal visible={showFailureModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                        <XCircle size={60} color="#F44336" />
                        <Text style={[styles.modalTitle, { color: colors.text }]}>
                            Payment Failed
                        </Text>
                        <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
                            {errorMessage || 'Something went wrong. Please try again.'}
                        </Text>
                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                                onPress={handleRetry}
                            >
                                <Text style={styles.modalButtonText}>Retry</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[
                                    styles.modalButton,
                                    { backgroundColor: colors.textSecondary },
                                ]}
                                onPress={() => {
                                    setShowFailureModal(false);
                                    navigation.goBack();
                                }}
                            >
                                <Text style={styles.modalButtonText}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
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
        paddingHorizontal: 16,
        paddingVertical: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    placeholder: {
        width: 40,
    },
    content: {
        flex: 1,
        padding: 16,
    },
    amountCard: {
        padding: 24,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    amountLabel: {
        fontSize: 14,
        marginBottom: 8,
    },
    amountValue: {
        fontSize: 36,
        fontWeight: '700',
        marginBottom: 12,
    },
    secureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    secureText: {
        fontSize: 12,
    },
    methodsSection: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 16,
    },
    methodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
    },
    methodIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    methodInfo: {
        flex: 1,
    },
    methodName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    methodDescription: {
        fontSize: 12,
    },
    radioButton: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioInner: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#fff',
    },
    statusCard: {
        padding: 20,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 16,
    },
    statusText: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 12,
        textAlign: 'center',
    },
    stepText: {
        fontSize: 12,
        marginTop: 4,
    },
    errorCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFEBEE',
        padding: 16,
        borderRadius: 12,
        gap: 12,
        marginBottom: 16,
    },
    errorText: {
        flex: 1,
        color: '#F44336',
        fontSize: 14,
    },
    footer: {
        padding: 16,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    payButton: {
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    payButtonDisabled: {
        opacity: 0.5,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalContent: {
        width: '85%',
        padding: 32,
        borderRadius: 20,
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 8,
    },
    modalMessage: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 16,
    },
    transactionId: {
        fontSize: 12,
        textAlign: 'center',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
    modalButton: {
        flex: 1,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
