import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    RefreshControl,
    ScrollView,
    StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
    Wallet,
    Eye,
    EyeOff,
    ChevronRight,
    ShieldCheck,
    Lock,
    Banknote,
    ArrowUpRight,
    ArrowDownLeft,
} from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

interface WalletBalanceScreenProps {
    navigation: any;
    route: any;
}

export default function WalletBalanceScreen({ navigation, route }: WalletBalanceScreenProps) {
    const { colors, isDark } = useTheme();
    const [user, setUser] = useState(route.params?.user || {});
    const [balance, setBalance] = useState(user?.balance || '0.00');
    const [balanceVisible, setBalanceVisible] = useState(false);
    const [transactions, setTransactions] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const userId = route.params?.userId || user?.id;

    useFocusEffect(
        useCallback(() => {
            if (userId && isUnlocked) {
                fetchUserData();
                fetchTransactions();
            }
        }, [userId, isUnlocked])
    );

    const authenticate = async () => {
        try {
            const hasAuth = await LocalAuthentication.isEnrolledAsync();
            if (!hasAuth) {
                setIsUnlocked(true);
                return;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Unlock your Secure Wallet',
                fallbackLabel: 'Enter Password',
            });

            if (result.success) {
                setIsUnlocked(true);
                fetchUserData();
            }
        } catch (error) {
            console.error(error);
            setIsUnlocked(true);
        }
    };

    const fetchUserData = async (silent = false) => {
        try {
            const response = await fetch(`${API_URL}/user/profile/${userId}`);
            const data = await response.json();
            if (data.success) {
                setUser(data.user);
                setBalance(data.user.balance);
            }
        } catch (error) {
            if (!silent) console.error('Error fetching user data:', error);
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await fetch(`${API_URL}/payment/transactions?userId=${userId}&limit=5`);
            const data = await response.json();
            if (data.success) {
                setTransactions(data.transactions);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchUserData();
        setRefreshing(false);
    };

    // Lock Screen
    if (!isUnlocked) {
        return (
            <View style={[styles.container, styles.lockContainer, { backgroundColor: colors.background }]}>
                <View style={styles.lockIconContainer}>
                    <ShieldCheck size={80} color={colors.primary} />
                </View>
                <Text style={[styles.lockTitle, { color: colors.text }]}>Secure Wallet</Text>
                <Text style={[styles.lockSubtitle, { color: colors.textSecondary }]}>
                    Your wallet is encrypted and protected. Authenticate to access your wallet and loan money.
                </Text>
                <TouchableOpacity
                    style={[styles.unlockButton, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
                    onPress={authenticate}
                >
                    <Lock size={20} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.unlockButtonText}>Access Wallet</Text>
                </TouchableOpacity>
                <Text style={[styles.securedBy, { color: colors.textTertiary }]}>
                    <ShieldCheck size={12} color={colors.textTertiary} /> Secured by SmartPay Shield
                </Text>
            </View>
        );
    }

    // Unlocked Wallet Screen - SIMPLIFIED
    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
            }
            contentContainerStyle={styles.scrollContent}
        >
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.background }]}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backButton, { backgroundColor: colors.card }]}>
                    <ChevronRight size={24} color={colors.text} style={{ transform: [{ rotate: '180deg' }] }} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Wallet</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Main Balance Card */}
            <View style={[styles.balanceCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                <View style={styles.balanceHeader}>
                    <View style={[styles.walletIconContainer, { backgroundColor: `${colors.primary}20` }]}>
                        <Wallet size={32} color={colors.primary} />
                    </View>
                    <TouchableOpacity
                        onPress={() => setBalanceVisible(!balanceVisible)}
                        style={[styles.visibilityButton, { backgroundColor: colors.background }]}
                    >
                        {balanceVisible ? (
                            <Eye size={20} color={colors.textSecondary} />
                        ) : (
                            <EyeOff size={20} color={colors.textSecondary} />
                        )}
                    </TouchableOpacity>
                </View>

                <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Available Balance</Text>
                <Text style={[styles.balanceAmount, { color: colors.text }]}>
                    {balanceVisible ? `₹${parseFloat(balance).toLocaleString('en-IN')}` : '₹ ••••••'}
                </Text>

                {user?.vpa && (
                    <View style={[styles.vpaContainer, { backgroundColor: `${colors.primary}10` }]}>
                        <Text style={[styles.vpaLabel, { color: colors.textSecondary }]}>UPI ID:</Text>
                        <Text style={[styles.vpaText, { color: colors.primary }]}>{user.vpa}</Text>
                    </View>
                )}
            </View>

            {/* Wallet Account Details */}
            <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.accountHeader}>
                    <ShieldCheck size={20} color={colors.primary} style={styles.accountHeaderIcon} />
                    <Text style={[styles.accountHeaderText, { color: colors.text }]}>SmartPay Wallet Account</Text>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Account Holder</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>{user.fullName || 'SmartPay User'}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Wallet ID</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>WAL-{userId?.toString().padStart(6, '0')}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Virtual A/C No.</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>
                        {user.phoneNumber ? `91${user.phoneNumber}` : 'N/A'}
                    </Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>IFSC Code</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>SMART000123</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>UPI ID</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>{user.vpa || 'N/A'}</Text>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>KYC Status</Text>
                    <View style={[styles.statusBadge, {
                        backgroundColor: user.kycStatus === 'verified' ? '#4CAF5020' : '#FFC10720'
                    }]}>
                        <View style={[styles.statusDot, {
                            backgroundColor: user.kycStatus === 'verified' ? '#4CAF50' : '#FFC107'
                        }]} />
                        <Text style={[styles.statusText, {
                            color: user.kycStatus === 'verified' ? '#4CAF50' : '#FFC107'
                        }]}>
                            {user.kycStatus ? user.kycStatus.toUpperCase() : 'PENDING'}
                        </Text>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Monthly Limit</Text>
                    <Text style={[styles.detailValue, { color: colors.text }]}>
                        {user.kycStatus === 'verified' ? '₹1,00,000' : '₹10,000'}
                    </Text>
                </View>
            </View>

            {/* Actions Container */}
            <View style={styles.actionContainer}>
                {/* Load Money Button */}
                <TouchableOpacity
                    style={[styles.loanButton, { backgroundColor: '#4CAF50', marginBottom: 16 }]}
                    onPress={() => navigation.navigate('LoadMoney', { userId, currentBalance: balance })}
                >
                    <View style={styles.loanButtonContent}>
                        <View style={styles.loanIconContainer}>
                            <Banknote size={28} color="#fff" />
                        </View>
                        <View style={styles.loanTextContainer}>
                            <Text style={styles.loanButtonTitle}>Load Money</Text>
                            <Text style={styles.loanButtonSubtitle}>
                                Add funds to your wallet instantly
                            </Text>
                        </View>
                        <ChevronRight size={24} color="#fff" />
                    </View>
                </TouchableOpacity>

                {/* Loan Money Button */}
                <TouchableOpacity
                    style={[styles.loanButton, { backgroundColor: colors.primary }]}
                    onPress={() => navigation.navigate('RazorpayLoan', { userId, currentBalance: balance })}
                >
                    <View style={styles.loanButtonContent}>
                        <View style={styles.loanIconContainer}>
                            <Wallet size={28} color="#fff" />
                        </View>
                        <View style={styles.loanTextContainer}>
                            <Text style={styles.loanButtonTitle}>Loan Money</Text>
                            <Text style={styles.loanButtonSubtitle}>
                                Get instant loan up to ₹50,000
                            </Text>
                        </View>
                        <ChevronRight size={24} color="#fff" />
                    </View>
                </TouchableOpacity>
            </View>

            {/* Info Card */}
            <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                <View style={[styles.infoIconContainer, { backgroundColor: `${colors.primary}15` }]}>
                    <ShieldCheck size={20} color={colors.primary} />
                </View>
                <View style={styles.infoTextContainer}>
                    <Text style={[styles.infoTitle, { color: colors.text }]}>
                        Secure & Instant
                    </Text>
                    <Text style={[styles.infoSubtitle, { color: colors.textSecondary }]}>
                        Get instant loans with flexible repayment options. No collateral needed.
                    </Text>
                </View>
            </View>

            {/* Recent Activity Section */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Recent Activity</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Transactions', { userId, user })}>
                        <Text style={[styles.viewAllText, { color: colors.primary }]}>View All</Text>
                    </TouchableOpacity>
                </View>

                <View style={[styles.transactionsList, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    {transactions.length > 0 ? (
                        transactions.map((txn: any, index: number) => (
                            <TouchableOpacity
                                key={txn.transactionId || index}
                                style={[styles.transactionItem, { borderBottomColor: index === transactions.length - 1 ? 'transparent' : `${colors.border}40` }]}
                                onPress={() => navigation.navigate('TransactionDetails', { transaction: txn })}
                            >
                                <View style={[
                                    styles.txnIcon,
                                    { backgroundColor: txn.type === 'income' ? '#4CAF5020' : '#E74C3C20' }
                                ]}>
                                    {txn.type === 'income' ? (
                                        <ArrowDownLeft size={20} color="#4CAF50" />
                                    ) : (
                                        <ArrowUpRight size={20} color="#E74C3C" />
                                    )}
                                </View>
                                <View style={styles.txnContent}>
                                    <Text style={[styles.txnTitle, { color: colors.text }]} numberOfLines={1}>
                                        {txn.title || txn.type}
                                    </Text>
                                    <Text style={styles.txnDate}>
                                        {new Date(txn.created_at).toLocaleDateString()} • {new Date(txn.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                </View>
                                <Text style={[
                                    styles.txnAmount,
                                    { color: txn.type === 'income' ? '#4CAF50' : colors.text }
                                ]}>
                                    {txn.type === 'income' ? '+' : '-'}₹{Math.abs(txn.amount).toLocaleString('en-IN')}
                                </Text>
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={{ color: colors.textSecondary }}>No recent transactions</Text>
                        </View>
                    )}
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    balanceCard: {
        margin: 20,
        marginTop: 10,
        padding: 32,
        borderRadius: 24,
        elevation: 8,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
    },
    balanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    walletIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
    },
    visibilityButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    balanceLabel: {
        fontSize: 14,
        marginBottom: 8,
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    balanceAmount: {
        fontSize: 48,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    vpaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
    },
    vpaLabel: {
        fontSize: 12,
        fontWeight: '600',
        marginRight: 8,
    },
    vpaText: {
        fontSize: 14,
        fontWeight: '600',
    },
    actionContainer: {
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    loanButton: {
        borderRadius: 20,
        padding: 20,
        elevation: 6,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    loanButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    loanIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    loanTextContainer: {
        flex: 1,
    },
    loanButtonTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    loanButtonSubtitle: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.9)',
    },
    infoCard: {
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    infoIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoTextContainer: {
        flex: 1,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    infoSubtitle: {
        fontSize: 12,
        lineHeight: 18,
    },
    // Lock Screen Styles
    lockContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    lockIconContainer: {
        marginBottom: 24,
        padding: 24,
        backgroundColor: '#6C63FF20',
        borderRadius: 50,
    },
    lockTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    lockSubtitle: {
        fontSize: 15,
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    unlockButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 16,
        elevation: 6,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    unlockButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    securedBy: {
        marginTop: 40,
        fontSize: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        opacity: 0.7,
    },
    // Bank Details Styles
    bankDetailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    bankLabel: {
        fontSize: 14,
        fontWeight: '500',
    },
    bankValue: {
        fontSize: 14,
        fontWeight: 'bold',
        fontFamily: 'monospace', // Or just 'System' if monospace looks bad, but useful for account numbers
    },
    // Recent Activity Styles
    section: {
        marginBottom: 24,
        paddingHorizontal: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
    },
    viewAllText: {
        fontSize: 14,
        fontWeight: '500',
    },
    transactionsList: {
        borderRadius: 16,
        borderWidth: 1,
        overflow: 'hidden',
    },
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
    },
    txnIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    txnContent: {
        flex: 1,
        marginRight: 12,
    },
    txnTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 4,
    },
    txnDate: {
        fontSize: 12,
        color: '#999',
    },
    txnAmount: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    emptyState: {
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    // Wallet Details Styles
    detailsCard: {
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
    },
    detailsTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    detailLabel: {
        fontSize: 14,
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'monospace',
    },
    copyButton: {
        padding: 4,
    },
    sectionDivider: {
        height: 1,
        backgroundColor: 'rgba(0,0,0,0.1)',
        marginVertical: 12,
    },
    accountHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    accountHeaderIcon: {
        marginRight: 8,
    },
    accountHeaderText: {
        fontSize: 16,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        width: '100%',
        opacity: 0.5,
        marginVertical: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#4CAF5020',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#4CAF50',
        marginRight: 6,
    },
    statusText: {
        fontSize: 12,
        color: '#4CAF50',
        fontWeight: '600',
    },
});
