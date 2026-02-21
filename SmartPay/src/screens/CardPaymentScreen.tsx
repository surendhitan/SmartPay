import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { ArrowLeft, CreditCard, Lock } from 'lucide-react-native';
import { API_URL } from '../config';

interface CardPaymentScreenProps {
    navigation: any;
    route: any;
}

export default function CardPaymentScreen({ navigation, route }: CardPaymentScreenProps) {
    const { amount, userId } = route.params;

    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');
    const [cardType, setCardType] = useState<'debit' | 'credit'>('debit');
    const [loading, setLoading] = useState(false);

    // Card number formatting
    const formatCardNumber = (text: string) => {
        const cleaned = text.replace(/\s/g, '');
        const formatted = cleaned.match(/.{1,4}/g)?.join(' ') || cleaned;
        return formatted;
    };

    const handleCardNumberChange = (text: string) => {
        const cleaned = text.replace(/\s/g, '');
        if (/^\d*$/.test(cleaned) && cleaned.length <= 16) {
            setCardNumber(formatCardNumber(cleaned));
            detectCardType(cleaned);
        }
    };

    // Detect card type based on number
    const detectCardType = (number: string) => {
        // Visa: starts with 4
        // Mastercard: starts with 51-55 or 2221-2720
        // RuPay: starts with 60, 65, 81, 82, 508
        // This is simplified detection
        if (number.startsWith('4')) {
            // Visa
        } else if (number.startsWith('5')) {
            // Mastercard
        } else if (number.startsWith('6')) {
            // RuPay or Discover
        }
    };

    // Expiry date formatting
    const handleExpiryChange = (text: string) => {
        const cleaned = text.replace(/\D/g, '');
        if (cleaned.length <= 4) {
            if (cleaned.length >= 2) {
                setExpiryDate(cleaned.slice(0, 2) + '/' + cleaned.slice(2));
            } else {
                setExpiryDate(cleaned);
            }
        }
    };

    // CVV validation
    const handleCvvChange = (text: string) => {
        if (/^\d*$/.test(text) && text.length <= 3) {
            setCvv(text);
        }
    };

    // Card holder name validation
    const handleCardHolderChange = (text: string) => {
        // Only allow letters and spaces
        if (/^[a-zA-Z\s]*$/.test(text)) {
            setCardHolder(text.toUpperCase());
        }
    };

    // Validate card details
    const validateCard = (): boolean => {
        const cleanedCardNumber = cardNumber.replace(/\s/g, '');

        // Card number validation (Luhn algorithm)
        if (cleanedCardNumber.length !== 16) {
            Alert.alert('Invalid Card', 'Card number must be 16 digits');
            return false;
        }

        if (!luhnCheck(cleanedCardNumber)) {
            Alert.alert('Invalid Card', 'Please enter a valid card number');
            return false;
        }

        // Card holder validation
        if (cardHolder.trim().length < 3) {
            Alert.alert('Invalid Name', 'Please enter card holder name');
            return false;
        }

        // Expiry validation
        if (expiryDate.length !== 5) {
            Alert.alert('Invalid Expiry', 'Please enter expiry date (MM/YY)');
            return false;
        }

        const [month, year] = expiryDate.split('/');
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear() % 100;
        const currentMonth = currentDate.getMonth() + 1;

        if (parseInt(month) < 1 || parseInt(month) > 12) {
            Alert.alert('Invalid Expiry', 'Invalid month');
            return false;
        }

        if (parseInt(year) < currentYear ||
            (parseInt(year) === currentYear && parseInt(month) < currentMonth)) {
            Alert.alert('Card Expired', 'This card has expired');
            return false;
        }

        // CVV validation
        if (cvv.length !== 3) {
            Alert.alert('Invalid CVV', 'CVV must be 3 digits');
            return false;
        }

        return true;
    };

    // Luhn algorithm for card validation
    const luhnCheck = (cardNumber: string): boolean => {
        let sum = 0;
        let isEven = false;

        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber[i]);

            if (isEven) {
                digit *= 2;
                if (digit > 9) {
                    digit -= 9;
                }
            }

            sum += digit;
            isEven = !isEven;
        }

        return sum % 10 === 0;
    };

    const handlePayment = async () => {
        if (!validateCard()) {
            return;
        }

        setLoading(true);

        try {
            // 1. Process Card Payment (Add Money/Gateway Transaction)
            const response = await fetch(`${API_URL}/payment/card`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    amount: parseInt(amount),
                    cardType,
                    cardNumber: cardNumber.replace(/\s/g, '').slice(-4), // Only last 4 digits
                    cardHolder,
                    gateway: 'razorpay' // Explicitly use Razorpay
                }),
            });

            const data = await response.json();

            if (data.success) {
                // Check if this is part of a Recharge/Bill Pay flow
                if (route.params.operator || route.params.category || route.params.billerName) {
                    await performRecharge(data.transactionId);
                } else {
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
                }
            } else {
                Alert.alert('Payment Failed', data.message || 'Please try again');
            }
        } catch (error) {
            console.error('Payment error:', error);
            Alert.alert('Error', 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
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
            console.error('Recharge execution error:', error);
            Alert.alert(
                'Status Unknown',
                'Payment successful but recharge status is unknown. Please check transaction history.',
                [{ text: 'OK', onPress: () => navigation.navigate('MainTabs', { screen: 'Home' }) }]
            );
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Card Payment</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Amount Display */}
                <View style={styles.amountContainer}>
                    <Text style={styles.amountLabel}>Amount to Pay</Text>
                    <Text style={styles.amountValue}>â‚¹{parseInt(amount).toLocaleString('en-IN')}</Text>
                </View>

                {/* Card Type Selection */}
                <View style={styles.cardTypeContainer}>
                    <TouchableOpacity
                        style={[styles.cardTypeButton, cardType === 'debit' && styles.cardTypeButtonActive]}
                        onPress={() => setCardType('debit')}
                    >
                        <Text style={[styles.cardTypeText, cardType === 'debit' && styles.cardTypeTextActive]}>
                            Debit Card
                        </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.cardTypeButton, cardType === 'credit' && styles.cardTypeButtonActive]}
                        onPress={() => setCardType('credit')}
                    >
                        <Text style={[styles.cardTypeText, cardType === 'credit' && styles.cardTypeTextActive]}>
                            Credit Card
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Card Preview */}
                <View style={styles.cardPreview}>
                    <View style={styles.cardChip} />
                    <Text style={styles.cardNumberPreview}>
                        {cardNumber || 'â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢ â€¢â€¢â€¢â€¢'}
                    </Text>
                    <View style={styles.cardDetails}>
                        <View>
                            <Text style={styles.cardLabel}>CARD HOLDER</Text>
                            <Text style={styles.cardValue}>{cardHolder || 'YOUR NAME'}</Text>
                        </View>
                        <View>
                            <Text style={styles.cardLabel}>EXPIRES</Text>
                            <Text style={styles.cardValue}>{expiryDate || 'MM/YY'}</Text>
                        </View>
                    </View>
                    <View style={styles.cardBrand}>
                        <CreditCard size={32} color="#fff" />
                    </View>
                </View>

                {/* Card Number */}
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Card Number</Text>
                    <TextInput
                        style={styles.input}
                        value={cardNumber}
                        onChangeText={handleCardNumberChange}
                        placeholder="1234 5678 9012 3456"
                        placeholderTextColor="#555"
                        keyboardType="numeric"
                        maxLength={19}
                    />
                </View>

                {/* Card Holder Name */}
                <View style={styles.inputGroup}>
                    <Text style={styles.inputLabel}>Card Holder Name</Text>
                    <TextInput
                        style={styles.input}
                        value={cardHolder}
                        onChangeText={handleCardHolderChange}
                        placeholder="JOHN DOE"
                        placeholderTextColor="#555"
                        autoCapitalize="characters"
                    />
                </View>

                {/* Expiry and CVV */}
                <View style={styles.row}>
                    <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
                        <Text style={styles.inputLabel}>Expiry Date</Text>
                        <TextInput
                            style={styles.input}
                            value={expiryDate}
                            onChangeText={handleExpiryChange}
                            placeholder="MM/YY"
                            placeholderTextColor="#555"
                            keyboardType="numeric"
                            maxLength={5}
                        />
                    </View>
                    <View style={[styles.inputGroup, { flex: 1 }]}>
                        <Text style={styles.inputLabel}>CVV</Text>
                        <TextInput
                            style={styles.input}
                            value={cvv}
                            onChangeText={handleCvvChange}
                            placeholder="123"
                            placeholderTextColor="#555"
                            keyboardType="numeric"
                            maxLength={3}
                            secureTextEntry
                        />
                    </View>
                </View>

                {/* Security Info */}
                <View style={styles.securityInfo}>
                    <Lock size={16} color="#2ECC71" />
                    <Text style={styles.securityText}>
                        Your card details are encrypted and secure
                    </Text>
                </View>

                {/* Pay Button */}
                <TouchableOpacity
                    style={[styles.payButton, loading && styles.payButtonDisabled]}
                    onPress={handlePayment}
                    disabled={loading}
                >
                    <Text style={styles.payButtonText}>
                        {loading ? 'Processing...' : `Pay â‚¹${parseInt(amount).toLocaleString('en-IN')}`}
                    </Text>
                </TouchableOpacity>

                {/* Accepted Cards */}
                <View style={styles.acceptedCards}>
                    <Text style={styles.acceptedCardsText}>We Accept</Text>
                    <Text style={styles.cardLogos}>ðŸ’³ Visa â€¢ Mastercard â€¢ RuPay</Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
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
    cardTypeContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 24,
    },
    cardTypeButton: {
        flex: 1,
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#1E1E1E',
        borderWidth: 2,
        borderColor: '#333',
        alignItems: 'center',
    },
    cardTypeButtonActive: {
        borderColor: '#6C63FF',
        backgroundColor: '#6C63FF20',
    },
    cardTypeText: {
        color: '#888',
        fontWeight: '600',
    },
    cardTypeTextActive: {
        color: '#6C63FF',
    },
    cardPreview: {
        backgroundColor: '#667eea',
        padding: 24,
        borderRadius: 16,
        marginBottom: 32,
        minHeight: 200,
        position: 'relative',
    },
    cardChip: {
        width: 50,
        height: 40,
        backgroundColor: '#FFD700',
        borderRadius: 8,
        marginBottom: 24,
    },
    cardNumberPreview: {
        fontSize: 22,
        color: '#fff',
        letterSpacing: 2,
        marginBottom: 24,
        fontWeight: '500',
    },
    cardDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    cardLabel: {
        fontSize: 10,
        color: '#ffffff99',
        marginBottom: 4,
    },
    cardValue: {
        fontSize: 14,
        color: '#fff',
        fontWeight: '600',
    },
    cardBrand: {
        position: 'absolute',
        right: 24,
        top: 24,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        color: '#fff',
        marginBottom: 8,
        fontWeight: '600',
    },
    input: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    row: {
        flexDirection: 'row',
    },
    securityInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 24,
        padding: 12,
        backgroundColor: '#2ECC7120',
        borderRadius: 8,
    },
    securityText: {
        fontSize: 12,
        color: '#2ECC71',
    },
    payButton: {
        backgroundColor: '#6C63FF',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginBottom: 20,
    },
    payButtonDisabled: {
        opacity: 0.6,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    acceptedCards: {
        alignItems: 'center',
    },
    acceptedCardsText: {
        fontSize: 12,
        color: '#888',
        marginBottom: 8,
    },
    cardLogos: {
        fontSize: 14,
        color: '#fff',
    },
});
