import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView, Modal } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Mail, Lock, Eye, EyeOff, ArrowUp, ShieldCheck, Database } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';
import authService from '../services/authService';
import apiService from '../services/apiService';

import { useTheme } from '../context/ThemeContext';
import { TranslatedText } from '../components/TranslatedText';
import { useTranslation } from '../hooks/useTranslation';

export default function LoginScreen({ navigation }: any) {
    const { colors, isDark } = useTheme();
    const [role, setRole] = useState<'User' | 'Admin'>('User');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [verifyingBlockchain, setVerifyingBlockchain] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    // Translations for placeholders
    const { t: emailPlaceholder } = useTranslation("Email, Phone, or UPI ID");
    const { t: passwordPlaceholder } = useTranslation("Password");
    const { t: loginText } = useTranslation("Login");
    const { t: verifyingIdentityFn } = useTranslation("Verifying Identity");
    const { t: loggingInFn } = useTranslation("Logging In");
    const { t: authCredsFn } = useTranslation("Authenticating credentials on distributed ledger...");
    const { t: secureConnFn } = useTranslation("Securely connecting to SmartPay server...");


    const testNetworkConnection = async () => {
        setLoading(true);

        try {
            console.log(`[NetworkTest] Testing connection to ${API_BASE_URL}`);

            const response = await apiService.checkHealth();

            if (response.success) {
                Alert.alert(
                    "✅ Connection Successful",
                    `Backend is reachable!\n\n` +
                    `URL: ${API_BASE_URL}\n` +
                    `Status: ${response.data?.status || 'OK'}\n\n` +
                    `If login still fails, check your credentials.`
                );
            } else {
                Alert.alert(
                    "❌ Connection Failed",
                    `Cannot reach backend at ${API_BASE_URL}\n\n` +
                    `This usually means:\n` +
                    `• Backend server is not running\n` +
                    `• Firewall is blocking the connection\n` +
                    `• Wrong IP address in config\n` +
                    `• Devices not on same WiFi network`
                );
            }
        } catch (err: any) {
            console.error('[NetworkTest] Error:', err);
            Alert.alert(
                "❌ Test Failed",
                `Cannot connect to backend\n\n` +
                `URL: ${API_BASE_URL}\n\n` +
                `Error: ${err.message || 'Network error'}\n\n` +
                `Please check:\n` +
                `• Backend is running\n` +
                `• IP address is correct\n` +
                `• Both devices on same network`
            );
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            setErrorMessage('Please enter both email and password');
            return;
        }

        setErrorMessage('');
        setLoading(true);

        try {
            console.log(`[LoginScreen] Attempting ${role} login for: ${email}`);

            // Use authService for login
            let data;
            if (role === 'Admin') {
                data = await authService.loginAdmin({ email, password });
            } else {
                data = await authService.login({ email, password });
            }

            console.log('[LoginScreen] Login successful:', data);

            if (data.success) {
                // User data and token are already stored by authService

                if (role === 'Admin' && data.admin) {
                    // Admin login successful
                    const currentAdmin = data.admin;
                    setVerifyingBlockchain(true);
                    // Increased delay for "well loaded" effect
                    setTimeout(() => {
                        setVerifyingBlockchain(false);
                        navigation.replace('AdminTabs', { user: currentAdmin });
                    }, 4000);
                } else if (role === 'User' && data.user) {
                    // User login successful
                    const currentUser = data.user;
                    setVerifyingBlockchain(true);
                    // Add delay for User login as well
                    setTimeout(() => {
                        setVerifyingBlockchain(false);
                        if (!currentUser.hasTpin) {
                            navigation.replace('GenerateTPIN', { userId: currentUser.id, fromLogin: true });
                        } else {
                            navigation.replace('MainTabs', {
                                screen: 'Home',
                                params: { userId: currentUser.id }
                            });
                        }
                    }, 3000);
                } else {
                    Alert.alert('Access Denied', `Role mismatch. This account is not authorized as ${role}.`);
                }
            } else {
                // Handle API errors
                const errorMsg = data.message || 'Invalid email or password.';
                setErrorMessage(errorMsg);
            }
        } catch (error: any) {
            console.error('[LoginScreen] Login Error:', error);

            let message = 'Could not connect to the server.';

            // Handle ApiError from apiService
            if (error.statusCode) {
                if (error.statusCode === 401) {
                    message = 'Invalid email or password.';
                } else if (error.statusCode === 403) {
                    message = 'Access denied. Please check your credentials.';
                } else if (error.statusCode >= 500) {
                    message = `Server error (${error.statusCode}). Please try again later.`;
                } else {
                    message = error.message || 'An error occurred during login.';
                }
            } else if (error.message && error.message.includes('timeout')) {
                message = `⏱️ Request timed out.\n\n` +
                    `The server took too long to respond.\n\n` +
                    `Please check:\n` +
                    `✓ Backend is running at ${API_BASE_URL}\n` +
                    `✓ Both devices on same WiFi network\n` +
                    `✓ No firewall blocking connection\n\n` +
                    `Tap "Test Network Connection" below to diagnose.`;
            } else if (error.message && error.message.includes('Network')) {
                message = `🌐 Network connection failed.\n\n` +
                    `Cannot reach server at:\n${API_BASE_URL}\n\n` +
                    `Troubleshooting:\n` +
                    `✓ Check WiFi connection\n` +
                    `✓ Verify backend is running\n` +
                    `✓ Ensure devices on same network\n\n` +
                    `Tap "Test Network Connection" below.`;
            } else if (error.message) {
                message = error.message;
            }

            setErrorMessage(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <StatusBar style={isDark ? "light" : "dark"} backgroundColor={colors.background} />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Card Container */}
                <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>
                            <Text style={styles.logoSmart}>Smart</Text>
                            <Text style={styles.logoPay}>Pay</Text>
                        </Text>
                        <View style={styles.logoIcon}>
                            <ArrowUp size={18} color="#FF6B6B" strokeWidth={3} />
                        </View>
                    </View>

                    {/* Role Selector - User & Admin */}
                    <View style={[styles.roleSelector, { backgroundColor: isDark ? colors.background : '#F5F5F5' }]}>
                        <TouchableOpacity
                            style={[styles.roleTab, role === 'User' && { backgroundColor: colors.primary, shadowColor: colors.shadow }]}
                            onPress={() => setRole('User')}
                        >
                            <TranslatedText
                                style={[styles.roleTabText, role === 'User' ? styles.roleTabTextActive : { color: colors.textSecondary }]}
                                text="User Login"
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.roleTab, role === 'Admin' && { backgroundColor: colors.primary, shadowColor: colors.shadow }]}
                            onPress={() => setRole('Admin')}
                        >
                            <TranslatedText
                                style={[styles.roleTabText, role === 'Admin' ? styles.roleTabTextActive : { color: colors.textSecondary }]}
                                text="Admin Login"
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Input Fields */}
                    <View style={styles.inputContainer}>
                        {errorMessage ? (
                            <View style={styles.errorContainer}>
                                <Text style={styles.errorText}>{errorMessage}</Text>
                                <TouchableOpacity onPress={testNetworkConnection} style={{ marginTop: 8 }}>
                                    <TranslatedText style={{ color: '#D9534F', textDecorationLine: 'underline', fontSize: 12, textAlign: 'center' }} text="Test Network Connection" />
                                </TouchableOpacity>
                            </View>
                        ) : null}

                        <TextInput
                            style={[styles.input, { backgroundColor: isDark ? colors.background : '#F8F8F8', borderColor: colors.border, color: colors.text }]}
                            placeholder={emailPlaceholder}
                            placeholderTextColor={colors.textTertiary}
                            keyboardType="default"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />

                        <View style={[styles.passwordContainer, { backgroundColor: isDark ? colors.background : '#F8F8F8', borderColor: colors.border }]}>
                            <TextInput
                                style={[styles.passwordInput, { color: colors.text }]}
                                placeholder={passwordPlaceholder}
                                placeholderTextColor={colors.textTertiary}
                                secureTextEntry={!showPassword}
                                value={password}
                                onChangeText={setPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
                                {showPassword ? <EyeOff size={20} color={colors.textSecondary} /> : <Eye size={20} color={colors.textSecondary} />}
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                        style={[styles.loginButton, { backgroundColor: colors.primary, shadowColor: colors.shadow }, loading && styles.loginButtonDisabled]}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.loginButtonText}>{loginText}</Text>
                        )}
                    </TouchableOpacity>

                    {/* Sign Up Link */}
                    <TouchableOpacity
                        style={styles.signupContainer}
                        onPress={() => navigation.navigate('Register')}
                    >
                        <View style={{ flexDirection: 'row' }}>
                            <TranslatedText style={[styles.signupText, { color: colors.textSecondary }]} text="Don't have an account? " />
                            <TranslatedText style={[styles.signupLink, { color: colors.primary }]} text="Sign up" />
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Enhanced Loading Modal */}
            <Modal
                transparent={true}
                visible={loading || verifyingBlockchain}
                animationType="fade"
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.iconContainer}>
                            {verifyingBlockchain ? (
                                <View>
                                    <ShieldCheck size={60} color="#6C63FF" />
                                    <View style={styles.badgeIcon}>
                                        <Database size={24} color="#fff" />
                                    </View>
                                </View>
                            ) : (
                                <View style={styles.loadingCircle}>
                                    <ActivityIndicator size="large" color="#6C63FF" />
                                </View>
                            )}
                        </View>

                        <Text style={styles.modalTitle}>
                            {verifyingBlockchain ? verifyingIdentityFn : loggingInFn}
                        </Text>

                        <Text style={styles.modalText}>
                            {verifyingBlockchain
                                ? authCredsFn
                                : secureConnFn}
                        </Text>

                        <View style={styles.progressBar}>
                            <View style={[
                                styles.progressFill,
                                { width: verifyingBlockchain ? '80%' : '30%' }
                            ]} />
                        </View>
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E8E8F0',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingVertical: 40,
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 32,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
        elevation: 8,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
    },
    logoText: {
        fontSize: 36,
        fontWeight: 'bold',
    },
    logoSmart: {
        color: '#6C63FF',
    },
    logoPay: {
        color: '#FF6B6B',
    },
    logoIcon: {
        marginLeft: 4,
        marginTop: -12,
    },
    roleSelector: {
        flexDirection: 'row',
        backgroundColor: '#F5F5F5',
        borderRadius: 30,
        padding: 4,
        marginBottom: 32,
    },
    roleTab: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: 26,
    },
    roleTabActive: {
        backgroundColor: '#6C63FF',
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    roleTabText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#666',
    },
    roleTabTextActive: {
        color: '#fff',
    },
    inputContainer: {
        width: '100%',
        marginBottom: 24,
    },
    input: {
        backgroundColor: '#F8F8F8',
        borderRadius: 14,
        paddingHorizontal: 20,
        paddingVertical: 18,
        fontSize: 15,
        color: '#333',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E5E5',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E5E5E5',
        paddingRight: 16,
    },
    passwordInput: {
        flex: 1,
        paddingHorizontal: 20,
        paddingVertical: 18,
        fontSize: 15,
        color: '#333',
    },
    eyeIcon: {
        padding: 4,
    },
    loginButton: {
        backgroundColor: '#6C63FF',
        borderRadius: 14,
        paddingVertical: 18,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    loginButtonDisabled: {
        opacity: 0.7,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
    },
    signupContainer: {
        alignItems: 'center',
        marginTop: 8,
    },
    signupText: {
        fontSize: 14,
        color: '#666',
    },
    signupLink: {
        color: '#6C63FF',
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: '#fff',
        padding: 40,
        borderRadius: 24,
        alignItems: 'center',
        width: '85%',
        maxWidth: 340,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        marginBottom: 24,
        position: 'relative',
    },
    badgeIcon: {
        position: 'absolute',
        bottom: -8,
        right: -8,
        backgroundColor: '#6C63FF',
        padding: 8,
        borderRadius: 16,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 4,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    modalText: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    progressBar: {
        width: '100%',
        height: 6,
        backgroundColor: '#E5E5E5',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressFill: {
        width: '100%',
        height: '100%',
        backgroundColor: '#6C63FF',
    },
    errorContainer: {
        backgroundColor: '#FFE5E5',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FFD7D7',
        marginBottom: 16,
    },
    errorText: {
        color: '#D9534F',
        fontSize: 14,
        textAlign: 'center',
    },
    loadingCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F0F0FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 4,
        borderColor: '#E0E0FF',
    },
});
