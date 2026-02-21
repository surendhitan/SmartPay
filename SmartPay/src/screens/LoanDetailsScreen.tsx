import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, CheckCircle2, AlertCircle, Percent, Clock, Banknote, ShieldCheck } from 'lucide-react-native';
import { API_BASE_URL } from '../config';

export default function LoanDetailsScreen({ navigation, route }: any) {
    const { colors } = useTheme();
    const { loan, userId } = route.params;

    const [amount, setAmount] = useState('');
    const [tenure, setTenure] = useState('');
    const [applying, setApplying] = useState(false);
    const [success, setSuccess] = useState(false);

    // Calculate EMI (Mock calculation)
    const calculateEMI = () => {
        if (!amount || !tenure) return 0;
        const p = parseFloat(amount);
        const r = parseFloat(loan.rate) / 12 / 100;
        const n = parseFloat(tenure) * 12; // tenure in years -> months

        if (p > 0 && r > 0 && n > 0) {
            const emi = p * r * (Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
            return Math.round(emi);
        }
        return 0;
    };

    const emi = calculateEMI();

    const handleApply = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid loan amount.');
            return;
        }
        if (!tenure || parseFloat(tenure) <= 0) {
            Alert.alert('Invalid Tenure', 'Please enter a valid tenure in years.');
            return;
        }

        setApplying(true);
        try {
            const response = await fetch(`${API_BASE_URL}/loans/apply`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    loanType: loan.id,
                    amount: parseFloat(amount),
                    tenureMonths: parseInt(tenure) * 12
                })
            });

            const data = await response.json();
            if (data.success) {
                setSuccess(true);
            } else {
                Alert.alert('Error', data.message || 'Failed to apply for loan');
            }
        } catch (error) {
            console.error('Loan Application Error:', error);
            Alert.alert('Error', 'An error occurred while applying');
        } finally {
            setApplying(false);
        }
    };

    if (success) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }]}>
                <CheckCircle2 size={100} color="#4CAF50" />
                <Text style={[styles.successTitle, { color: colors.text }]}>Application Submitted!</Text>
                <Text style={[styles.successDesc, { color: colors.textSecondary }]}>
                    Your application for {loan.title} of ₹{amount} has been successfully submitted. We will review it shortly.
                </Text>
                <TouchableOpacity
                    style={[styles.homeButton, { backgroundColor: colors.primary }]}
                    onPress={() => navigation.navigate('Loans')}
                >
                    <Text style={styles.homeButtonText}>Back to Loans</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{loan.title}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Hero Section */}
                <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
                    <View style={[styles.iconCircle, { backgroundColor: `${loan.color}20` }]}>
                        {/* We use a generic icon if the specific one isn't passed as a component, 
                            but we expect it to be passed or derived. Using generic for safety here 
                            or we can re-map icons if needed. For now assuming simple text/color */}
                        <Banknote size={40} color={loan.color} />
                    </View>
                    <Text style={[styles.loanTitle, { color: colors.text }]}>{loan.title}</Text>
                    <Text style={[styles.loanMax, { color: loan.color }]}>Get up to {loan.maxAmount}</Text>

                    <View style={styles.featuresRow}>
                        <View style={styles.featureItem}>
                            <Percent size={16} color={colors.textSecondary} />
                            <Text style={[styles.featureText, { color: colors.textSecondary }]}>{loan.rate} Interest</Text>
                        </View>
                        <View style={styles.divider} />
                        <View style={styles.featureItem}>
                            <Clock size={16} color={colors.textSecondary} />
                            <Text style={[styles.featureText, { color: colors.textSecondary }]}>{loan.tenure}</Text>
                        </View>
                    </View>
                </View>

                {/* Application Form */}
                <View style={styles.formSection}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Customize Your Loan</Text>

                    <View style={[styles.inputGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Loan Amount (₹)</Text>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder="Ex: 50000"
                            placeholderTextColor={colors.textTertiary}
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                        />
                    </View>

                    <View style={[styles.inputGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Tenure (Years)</Text>
                        <TextInput
                            style={[styles.input, { color: colors.text }]}
                            placeholder="Ex: 2"
                            placeholderTextColor={colors.textTertiary}
                            keyboardType="numeric"
                            value={tenure}
                            onChangeText={setTenure}
                        />
                    </View>

                    {/* EMI Estimator */}
                    {emi > 0 && (
                        <View style={[styles.emiCard, { backgroundColor: `${colors.primary}15`, borderColor: colors.primary }]}>
                            <Text style={[styles.emiLabel, { color: colors.primary }]}>Estimated Monthly EMI</Text>
                            <Text style={[styles.emiValue, { color: colors.primary }]}>₹{emi.toLocaleString()}</Text>
                            <Text style={styles.emiDisclaimer}>*Approximation based on {loan.rate} interest rate</Text>
                        </View>
                    )}
                </View>

                {/* Info / Requirements */}
                <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
                    <View style={styles.infoRow}>
                        <ShieldCheck size={20} color="#4CAF50" />
                        <Text style={[styles.infoText, { color: colors.text }]}>100% Secure Process</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <CheckCircle2 size={20} color="#4CAF50" />
                        <Text style={[styles.infoText, { color: colors.text }]}>Minimal Documentation Required</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <AlertCircle size={20} color="#FF9800" />
                        <Text style={[styles.infoText, { color: colors.text }]}>Processing Fee: 1% of Loan Amount</Text>
                    </View>
                </View>

            </ScrollView>

            {/* Footer */}
            <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                <TouchableOpacity
                    style={[styles.applyButton, { backgroundColor: amount && tenure ? colors.primary : colors.disabled }]}
                    onPress={handleApply}
                    disabled={!amount || !tenure || applying}
                >
                    {applying ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.applyButtonText}>Apply Now</Text>
                    )}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 100,
    },
    heroCard: {
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    loanTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    loanMax: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 20,
    },
    featuresRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 12,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6
    },
    featureText: {
        fontWeight: '500',
        fontSize: 14,
    },
    divider: {
        width: 1,
        height: 20,
        backgroundColor: '#CCC',
        marginHorizontal: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    formSection: {
        marginBottom: 24,
    },
    inputGroup: {
        marginBottom: 16,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    label: {
        fontSize: 12,
        marginBottom: 4,
    },
    input: {
        fontSize: 18,
        fontWeight: '600',
        padding: 0,
    },
    emiCard: {
        padding: 16,
        borderRadius: 12,
        marginTop: 10,
        alignItems: 'center',
        borderWidth: 1,
        borderStyle: 'dashed',
    },
    emiLabel: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    emiValue: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    emiDisclaimer: {
        fontSize: 10,
        opacity: 0.6,
        color: '#666'
    },
    infoSection: {
        padding: 20,
        borderRadius: 16,
        gap: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    infoText: {
        fontSize: 14,
        flex: 1,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
    },
    applyButton: {
        paddingVertical: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    applyButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 10,
    },
    successDesc: {
        textAlign: 'center',
        marginBottom: 30,
        fontSize: 16,
        paddingHorizontal: 20,
        lineHeight: 24,
    },
    homeButton: {
        paddingVertical: 15,
        paddingHorizontal: 40,
        borderRadius: 12,
    },
    homeButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
