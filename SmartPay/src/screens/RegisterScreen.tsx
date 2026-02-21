import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Mail, Lock, User, Shield, Phone, ArrowUp } from 'lucide-react-native';
import { API_BASE_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';
import { useTranslation } from '../hooks/useTranslation';

export default function RegisterScreen({ navigation }: any) {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [vpa, setVpa] = useState(''); // UPI ID / VPA
    const [loading, setLoading] = useState(false);

    // Translations for placeholders
    const { t: namePlaceholder } = useTranslation("Full Name *");
    const { t: emailPlaceholder } = useTranslation("Email *");
    const { t: phonePlaceholder } = useTranslation("Phone Number (Optional)");
    const { t: passwordPlaceholder } = useTranslation("Password *");
    const { t: upiPlaceholder } = useTranslation("UPI ID * (e.g. username@paytm)");

    const handleRegister = async () => {
        // Validate required fields
        if (!fullName || !email || !password || !vpa) {
            Alert.alert('Error', 'Please fill in all required fields (Full Name, Email, Password, UPI ID)');
            return;
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Error', 'Please enter a valid email address');
            return;
        }

        // Validate UPI ID format
        const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
        if (!vpaRegex.test(vpa)) {
            Alert.alert('Error', 'Please enter a valid UPI ID (e.g., username@paytm)');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    fullName,
                    email,
                    phoneNumber: phoneNumber || null,
                    password,
                    vpa
                }),
            });

            const data = await response.json();

            if (data.success) {
                Alert.alert(
                    'Success! 🎉',
                    `Account created successfully!\nWelcome bonus: ₹${data.user.balance}`,
                    [
                        { text: 'Login Now', onPress: () => navigation.navigate('Login') }
                    ]
                );
            } else {
                Alert.alert('Registration Failed', data.message || 'Something went wrong');
            }
        } catch (error) {
            console.error('Register error:', error);
            Alert.alert('Error', 'Could not connect to server. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar style="dark" />
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Card Container */}
                <View style={styles.card}>
                    {/* Logo Section */}
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>
                            <Text style={styles.logoSmart}>Smart</Text>
                            <Text style={styles.logoPay}>Pay</Text>
                        </Text>
                        <View style={styles.logoIcon}>
                            <ArrowUp size={18} color="#FF6B6B" strokeWidth={3} />
                        </View>
                    </View>
                    <TranslatedText style={styles.subtitle} text="Create Your Account" />

                    {/* Form Section */}
                    <View style={styles.formContainer}>
                        <View style={styles.inputWrapper}>
                            <User size={20} color="#6C63FF" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={namePlaceholder}
                                placeholderTextColor="#999"
                                value={fullName}
                                onChangeText={setFullName}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Mail size={20} color="#6C63FF" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={emailPlaceholder}
                                placeholderTextColor="#999"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Phone size={20} color="#6C63FF" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={phonePlaceholder}
                                placeholderTextColor="#999"
                                keyboardType="phone-pad"
                                value={phoneNumber}
                                onChangeText={setPhoneNumber}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Lock size={20} color="#6C63FF" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={passwordPlaceholder}
                                placeholderTextColor="#999"
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <Shield size={20} color="#6C63FF" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                placeholder={upiPlaceholder}
                                placeholderTextColor="#999"
                                autoCapitalize="none"
                                value={vpa}
                                onChangeText={setVpa}
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.button, loading && styles.buttonDisabled]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            {loading ? (
                                <View style={styles.loadingWrapper}>
                                    <ActivityIndicator color="#fff" />
                                    <TranslatedText style={styles.buttonText} text="Creating Account..." />
                                </View>
                            ) : (
                                <TranslatedText style={styles.buttonText} text="Sign Up" />
                            )}
                        </TouchableOpacity>

                        <TranslatedText style={styles.requiredNote} text="* Required fields" />
                    </View>

                    {/* Footer */}
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Login')}
                        style={styles.footer}
                    >
                        <View style={{ flexDirection: 'row' }}>
                            <TranslatedText style={styles.footerText} text="Already have an account? " />
                            <TranslatedText style={styles.footerLink} text="Log in" />
                        </View>
                    </TouchableOpacity>
                </View>
            </ScrollView>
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
        marginBottom: 8,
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
    subtitle: {
        fontSize: 18,
        color: '#666',
        textAlign: 'center',
        marginBottom: 32,
        fontWeight: '600',
    },
    formContainer: {
        width: '100%',
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F8F8',
        borderRadius: 14,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: '#E5E5E5',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#333',
    },
    button: {
        backgroundColor: '#6C63FF',
        height: 56,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 6,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    loadingWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: '700',
        marginLeft: 8,
    },
    requiredNote: {
        marginTop: 12,
        fontSize: 12,
        color: '#999',
        textAlign: 'center',
    },
    footer: {
        marginTop: 24,
        alignItems: 'center',
    },
    footerText: {
        color: '#666',
        fontSize: 14,
    },
    footerLink: {
        color: '#6C63FF',
        fontWeight: '700',
    },
});
