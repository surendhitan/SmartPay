import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Smartphone, Shield, Zap, ArrowRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }: any) {
    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Smartphone size={40} color="#fff" />
                </View>
                <Text style={styles.appName}>SmartPay</Text>
                <Text style={styles.tagline}>Fast, Secure & Simple Payments</Text>
            </View>

            {/* Features */}
            <View style={styles.featuresContainer}>
                <View style={styles.featureCard}>
                    <View style={[styles.featureIcon, { backgroundColor: '#6C63FF20' }]}>
                        <Zap size={32} color="#6C63FF" />
                    </View>
                    <Text style={styles.featureTitle}>Instant Transfers</Text>
                    <Text style={styles.featureDescription}>
                        Send money to anyone instantly using UPI
                    </Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={[styles.featureIcon, { backgroundColor: '#2ECC7120' }]}>
                        <Shield size={32} color="#2ECC71" />
                    </View>
                    <Text style={styles.featureTitle}>100% Secure</Text>
                    <Text style={styles.featureDescription}>
                        Bank-grade security for all your transactions
                    </Text>
                </View>

                <View style={styles.featureCard}>
                    <View style={[styles.featureIcon, { backgroundColor: '#E74C3C20' }]}>
                        <Smartphone size={32} color="#E74C3C" />
                    </View>
                    <Text style={styles.featureTitle}>Easy to Use</Text>
                    <Text style={styles.featureDescription}>
                        Simple and intuitive interface for everyone
                    </Text>
                </View>
            </View>

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={styles.loginButton}
                    onPress={() => navigation.navigate('Login')}
                >
                    <Text style={styles.loginButtonText}>Login</Text>
                    <ArrowRight size={20} color="#fff" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.registerButton}
                    onPress={() => navigation.navigate('Register')}
                >
                    <Text style={styles.registerButtonText}>Create Account</Text>
                </TouchableOpacity>

                <Text style={styles.footerText}>
                    By continuing, you agree to our Terms & Privacy Policy
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        paddingHorizontal: 24,
    },
    header: {
        alignItems: 'center',
        marginTop: 80,
        marginBottom: 40,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    appName: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    tagline: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
    },
    featuresContainer: {
        flex: 1,
        justifyContent: 'center',
        gap: 24,
    },
    featureCard: {
        backgroundColor: '#1E1E1E',
        padding: 24,
        borderRadius: 20,
        alignItems: 'center',
    },
    featureIcon: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    featureTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    featureDescription: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        lineHeight: 20,
    },
    buttonContainer: {
        paddingBottom: 40,
    },
    loginButton: {
        flexDirection: 'row',
        backgroundColor: '#6C63FF',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    registerButton: {
        backgroundColor: '#1E1E1E',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#6C63FF',
        marginBottom: 20,
    },
    registerButtonText: {
        color: '#6C63FF',
        fontSize: 18,
        fontWeight: 'bold',
    },
    footerText: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        lineHeight: 18,
    },
});
