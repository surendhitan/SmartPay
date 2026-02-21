import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { ArrowLeft, Briefcase, Car, Gem, Home, GraduationCap, ChevronRight, Percent, Clock } from 'lucide-react-native';
import { API_BASE_URL } from '../config';

interface Loan {
    id: number;
    loanType: string;
    amount: string;
    interestRate: string;
    tenureMonths: number;
    status: 'pending' | 'approved' | 'rejected' | 'active' | 'closed';
    createdAt: string;
}

export default function LoansScreen({ navigation, route }: any) {
    const { colors } = useTheme();
    const userId = route.params?.userId || 1; // Default to 1 if not passed
    const { loanType: initialLoanType } = route.params || {};

    const [loans, setLoans] = useState<Loan[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const loanOptions = [
        {
            id: 'personal',
            title: 'Personal Loan',
            icon: Briefcase,
            color: '#2962FF',
            rate: '13.5%',
            tenure: '1-5 Years',
            maxAmount: '₹50 Lakhs'
        },
        {
            id: 'car',
            title: 'Car Loan',
            icon: Car,
            color: '#FF6D00',
            rate: '9.0%',
            tenure: '3-7 Years',
            maxAmount: '₹1 Crore'
        },
        {
            id: 'gold',
            title: 'Gold Loan',
            icon: Gem,
            color: '#FFD600',
            rate: '10.0%',
            tenure: '1-3 Years',
            maxAmount: '₹25 Lakhs'
        },
        {
            id: 'home',
            title: 'Home Loan',
            icon: Home,
            color: '#00C853',
            rate: '8.5%',
            tenure: '5-30 Years',
            maxAmount: '₹5 Crores'
        },
        {
            id: 'education',
            title: 'Education Loan',
            icon: GraduationCap,
            color: '#AA00FF',
            rate: '11.0%',
            tenure: '5-15 Years',
            maxAmount: '₹40 Lakhs'
        }
    ];

    const fetchLoans = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/loans/my-loans?userId=${userId}`);
            const data = await response.json();
            if (data.success) {
                setLoans(data.loans);
            }
        } catch (error) {
            console.error('Error fetching loans:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchLoans();
        if (initialLoanType) {
            const loan = loanOptions.find(l => l.id === initialLoanType);
            if (loan) navigation.navigate('LoanDetails', { loan, userId });
        }
    }, [userId]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchLoans();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved': return '#4CAF50';
            case 'rejected': return '#F44336';
            case 'active': return '#2196F3';
            case 'closed': return '#9E9E9E';
            default: return '#FFC107';
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView
                contentContainerStyle={{ paddingBottom: 100 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {/* Header */}
                <View style={[styles.header, { backgroundColor: colors.card }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>SmartPay Loans</Text>
                </View>

                {/* Banner */}
                <View style={styles.bannerContainer}>
                    <View style={styles.banner}>
                        <View style={styles.bannerContent}>
                            <Text style={styles.bannerTitle}>Instant Approval</Text>
                            <Text style={styles.bannerSubtitle}>Get loans approved in minutes with minimal documentation.</Text>
                        </View>
                        <View style={styles.bannerIcon}>
                            <Briefcase size={40} color="white" />
                        </View>
                    </View>
                </View>

                {/* Active Loans Section */}
                {loans.length > 0 && (
                    <View style={styles.sectionContainer}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>My Loans</Text>
                        {loans.map((loan) => (
                            <View key={loan.id} style={[styles.myLoanCard, { backgroundColor: colors.card }]}>
                                <View style={styles.myLoanHeader}>
                                    <Text style={[styles.myLoanType, { color: colors.text }]}>
                                        {loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan
                                    </Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(loan.status) + '20' }]}>
                                        <Text style={[styles.statusText, { color: getStatusColor(loan.status) }]}>
                                            {loan.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.myLoanDetails}>
                                    <View>
                                        <Text style={styles.detailLabel}>Amount</Text>
                                        <Text style={[styles.detailValue, { color: colors.text }]}>₹{parseFloat(loan.amount).toLocaleString()}</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.detailLabel}>Tenure</Text>
                                        <Text style={[styles.detailValue, { color: colors.text }]}>{loan.tenureMonths} Months</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.detailLabel}>Interest</Text>
                                        <Text style={[styles.detailValue, { color: colors.text }]}>{loan.interestRate}%</Text>
                                    </View>
                                </View>
                            </View>
                        ))}
                    </View>
                )}

                {/* Loan Options List */}
                <View style={styles.optionsContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Apply New Loan</Text>

                    {loanOptions.map((loan) => (
                        <TouchableOpacity
                            key={loan.id}
                            style={[styles.loanCard, { backgroundColor: colors.card }]}
                            onPress={() => navigation.navigate('LoanDetails', { loan, userId })}
                        >
                            <View style={[styles.iconContainer, { backgroundColor: `${loan.color}20` }]}>
                                <loan.icon size={24} color={loan.color} />
                            </View>

                            <View style={styles.loanDetails}>
                                <Text style={[styles.loanTitle, { color: colors.text }]}>{loan.title}</Text>
                                <View style={styles.loanMeta}>
                                    <View style={styles.metaItem}>
                                        <Percent size={12} color={colors.textSecondary} />
                                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>{loan.rate}</Text>
                                    </View>
                                    <View style={styles.metaDivider} />
                                    <View style={styles.metaItem}>
                                        <Clock size={12} color={colors.textSecondary} />
                                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>{loan.tenure}</Text>
                                    </View>
                                </View>
                                <Text style={[styles.maxAmount, { color: loan.color }]}>Up to {loan.maxAmount}</Text>
                            </View>

                            <ChevronRight size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    ))}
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
        padding: 20,
        paddingTop: 60,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    bannerContainer: {
        padding: 20,
    },
    banner: {
        backgroundColor: '#2962FF',
        borderRadius: 20,
        padding: 24,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#2962FF',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    bannerContent: {
        flex: 1,
        marginRight: 20,
    },
    bannerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    bannerSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 14,
        lineHeight: 20,
    },
    bannerIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    sectionContainer: {
        padding: 20,
        paddingTop: 0,
    },
    optionsContainer: {
        padding: 20,
        paddingTop: 0,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    loanCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    loanDetails: {
        flex: 1,
    },
    loanTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    loanMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    metaText: {
        fontSize: 12,
        marginLeft: 4,
    },
    metaDivider: {
        width: 1,
        height: 10,
        backgroundColor: '#ccc',
        marginHorizontal: 8,
    },
    maxAmount: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    myLoanCard: {
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        borderLeftWidth: 4,
        borderLeftColor: '#2962FF'
    },
    myLoanHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    myLoanType: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    myLoanDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    detailLabel: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        minHeight: 400,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        marginBottom: 8,
    },
    input: {
        height: 50,
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
    },
    infoBox: {
        backgroundColor: '#f5f5f5',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
    },
    infoText: {
        color: '#666',
        marginBottom: 4,
    },
    applyButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    applyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    }
});
