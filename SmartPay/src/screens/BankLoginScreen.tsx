import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    SafeAreaView
} from 'react-native';
import { ArrowLeft, Lock, ShieldCheck, Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { API_BASE_URL } from '../config';

interface BankLoginScreenProps {
    navigation: any;
    route: any;
}

export default function BankLoginScreen({ navigation, route }: BankLoginScreenProps) {
    const { colors, isDark } = useTheme();
    const { bank, amount, userId, ...otherParams } = route.params;

    const [customerId, setCustomerId] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!customerId || !password) {
            Alert.alert('Error', 'Please enter both User ID and Password');
            return;
        }

        setLoading(true);
        try {
            // Simulate Bank API Call time
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Proceed with transaction call to backend
            const response = await fetch(`${API_BASE_URL}/payment/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    amount: parseFloat(amount),
                    method: 'NET_BANKING',
                    bankId: bank.id,
                    bankName: bank.name,
                    ...otherParams
                }),
            });

            const data = await response.json();

            if (data.success || response.ok) {
                Alert.alert(
                    'Payment Successful',
                    `₹${amount} paid successfully via ${bank.name}`,
                    [
                        {
                            text: 'Done',
                            onPress: () => navigation.navigate('MainTabs', { screen: 'Home' })
                        }
                    ]
                );
            } else {
                Alert.alert('Payment Failed', data.message || 'Transaction could not be completed');
            }
        } catch (error) {
            console.error('Bank Login Error:', error);
            Alert.alert('Error', 'Transaction failed due to network error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {bank.name} Login
                </Text>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.keyboardView}
            >
                <View style={styles.formContainer}>
                    <View style={styles.bankLogoContainer}>
                        <View style={[styles.logoCircle, { backgroundColor: bank.color || colors.primary }]}>
                            <Text style={styles.logoText}>{bank.name[0]}</Text>
                        </View>
                        <Text style={[styles.merchantText, { color: colors.textSecondary }]}>
                            Paying to SmartPay
                        </Text>
                        <Text style={[styles.amountText, { color: colors.text }]}>₹{amount}</Text>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Customer ID / User ID</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                            value={customerId}
                            onChangeText={setCustomerId}
                            placeholder="Enter Customer ID"
                            placeholderTextColor={colors.textTertiary}
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
                        <View style={[styles.passwordContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.passwordInput, { color: colors.text }]}
                                value={password}
                                onChangeText={setPassword}
                                placeholder="Enter Password"
                                placeholderTextColor={colors.textTertiary}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                {showPassword ? (
                                    <EyeOff size={20} color={colors.textSecondary} />
                                ) : (
                                    <Eye size={20} color={colors.textSecondary} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.loginButton, { backgroundColor: bank.color || colors.primary }, loading && styles.disabledButton]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginButtonText}>PAY ₹{amount}</Text>
                        )}
                    </TouchableOpacity>

                    <View style={styles.securityFooter}>
                        <Lock size={14} color="#666" />
                        <Text style={styles.securityText}>
                            Your login details are never stored by SmartPay. You are logging in directly with {bank.name}.
                        </Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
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
        padding: 16,
        paddingTop: Platform.OS === 'android' ? 40 : 16,
        elevation: 2,
    },
    backButton: {
        marginRight: 16,
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    keyboardView: {
        flex: 1,
    },
    formContainer: {
        flex: 1,
        padding: 24,
    },
    bankLogoContainer: {
        alignItems: 'center',
        marginBottom: 40,
        marginTop: 20,
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    merchantText: {
        fontSize: 14,
        marginBottom: 8,
    },
    amountText: {
        fontSize: 32,
        fontWeight: 'bold',
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        marginBottom: 8,
    },
    input: {
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        fontSize: 16,
    },
    passwordContainer: {
        height: 56,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
    passwordInput: {
        flex: 1,
        fontSize: 16,
        height: '100%',
    },
    eyeIcon: {
        padding: 4,
    },
    loginButton: {
        height: 56,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 32,
        elevation: 4,
    },
    disabledButton: {
        opacity: 0.7,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    securityFooter: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#f5f5f5',
        borderRadius: 8,
        alignItems: 'flex-start',
    },
    securityText: {
        flex: 1,
        fontSize: 12,
        color: '#666',
        marginLeft: 8,
        lineHeight: 18,
    },
});
