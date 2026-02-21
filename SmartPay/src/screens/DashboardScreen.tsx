import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { CreditCard, ArrowUpRight, ArrowDownLeft, Wallet, Bell, Menu, Scan, QrCode, Search, Phone, History, Eye, EyeOff, User, Smartphone, Tv, Zap, MoreHorizontal, Briefcase, Car, Gem, Home, GraduationCap, Truck, Wifi, Droplets, Flame } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { API_BASE_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';

interface Transaction {
    id: number;
    title: string;
    amount: number;
    date: string;
    type: 'income' | 'expense';
    icon: string;
}

interface DashboardData {
    user: {
        name: string;
        avatar: string;
        balance: number;
        currency: string;
        vpa: string;
    };
    stats: {
        income: number;
        expense: number;
    };
    recentTransactions: Transaction[];
    chartData: { label: string; value: number; amount: number }[];
}


import { useTheme } from '../context/ThemeContext';

export default function DashboardScreen({ navigation, route }: any) {
    const { colors, isDark } = useTheme();
    const userId = route.params?.userId || route.params?.user?.id || 1;
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            // Fetch user profile data
            const userResponse = await fetch(`${API_BASE_URL}/user/profile/${userId}`);
            const userData = await userResponse.json();

            // Fetch recent transactions (increased limit for analytics)
            const txResponse = await fetch(`${API_BASE_URL}/payment/transactions?userId=${userId}&limit=50`);
            const txData = await txResponse.json();

            // Calculate income and expense from transactions
            let income = 0;
            let expense = 0;

            // Initialize chart data (Mon-Sun)
            const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
            const weeklySpending = new Array(7).fill(0);

            if (txData.success && txData.transactions) {
                const now = new Date();
                const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

                txData.transactions.forEach((tx: any) => {
                    const amount = parseFloat(tx.amount);
                    const txDate = new Date(tx.createdAt);

                    // Total stats
                    if (tx.type === 'income') {
                        income += amount;
                    } else if (tx.type === 'expense') {
                        expense += amount;
                    }

                    // Chart data (only expenses from last 7 days)
                    if (tx.type === 'expense' && txDate >= oneWeekAgo) {
                        // getDay(): 0 = Sun, 1 = Mon... 6 = Sat
                        // Adjust to 0 = Mon, ... 6 = Sun
                        let dayIndex = txDate.getDay() - 1;
                        if (dayIndex === -1) dayIndex = 6; // Sunday

                        weeklySpending[dayIndex] += amount;
                    }
                });
            }

            // Normalize chart values for height (max 100%)
            const maxSpend = Math.max(...weeklySpending, 1); // Avoid div by 0
            const chartData = days.map((day, index) => ({
                label: day,
                value: (weeklySpending[index] / maxSpend) * 100, // percentage height
                amount: weeklySpending[index]
            }));

            // Format data for dashboard
            const dashboardData: DashboardData = {
                user: {
                    name: userData.user?.fullName || 'User',
                    avatar: userData.user?.profilePicture || '',
                    balance: parseFloat(userData.user?.balance || 0),
                    currency: 'INR',
                    vpa: userData.user?.vpa || ''
                },
                stats: {
                    income,
                    expense
                },
                recentTransactions: txData.success && txData.transactions ? txData.transactions.slice(0, 5).map((tx: any) => ({
                    id: tx.id,
                    title: tx.title || 'Transaction',
                    amount: parseFloat(tx.amount),
                    date: new Date(tx.createdAt).toLocaleDateString('en-IN'),
                    type: tx.type,
                    icon: tx.type === 'income' ? 'arrow-down' : 'arrow-up'
                })) : [],
                chartData: chartData
            };

            setData(dashboardData);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            // Set default data on error
            setData({
                user: {
                    name: 'User',
                    avatar: '',
                    balance: 0,
                    currency: 'INR',
                    vpa: ''
                },
                stats: {
                    income: 0,
                    expense: 0
                },
                recentTransactions: [],
                chartData: []
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
        }, [userId])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    if (loading && !data) {
        return (
            <View style={styles.loadingContainer}>
                <TranslatedText text="Loading SmartPay..." style={styles.loadingText} />
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <TranslatedText text="Welcome back," style={[styles.greeting, { color: colors.textSecondary }]} />
                    <Text style={[styles.userName, { color: colors.text }]}>{data?.user.name || 'User'}</Text>
                    <Text style={[styles.userVpa, { color: colors.textSecondary }]}>{data?.user.vpa || ''}</Text>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => navigation.navigate('UserNotifications', { userId, user: data?.user })}
                    >
                        <Bell size={24} color="#333" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Quick Actions */}
            <View style={styles.sectionHeader}>
                <TranslatedText text="Quick Actions" style={[styles.sectionTitle, { color: colors.text }]} />
            </View>

            <View style={styles.actionsGrid}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('ScanPay', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
                        <Scan size={24} color="#2196F3" />
                    </View>
                    <TranslatedText text="Scan QR" style={styles.actionLabel} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Payment', { userId, mode: 'contact' })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
                        <Phone size={24} color="#4CAF50" />
                    </View>
                    <TranslatedText text="To Phone" style={styles.actionLabel} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('BankTransfer', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
                        <User size={24} color="#FF9800" />
                    </View>
                    <TranslatedText text="Bank Transfer" style={styles.actionLabel} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('Transactions', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
                        <History size={24} color="#9C27B0" />
                    </View>
                    <TranslatedText text="History" style={styles.actionLabel} />
                </TouchableOpacity>
            </View>

            {/* Bills & Recharge Section */}
            <View style={styles.sectionHeader}>
                <TranslatedText text="Bills & Recharge" style={[styles.sectionTitle, { color: colors.text }]} />
            </View>

            <View style={styles.actionsGrid}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('MobileRecharge', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#E8EAF6' }]}>
                        <Smartphone size={24} color="#3F51B5" />
                    </View>
                    <TranslatedText text="Recharge" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('DTHRecharge', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#FFEBEE' }]}>
                        <Tv size={24} color="#E53935" />
                    </View>
                    <TranslatedText text="DTH" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('BillPayment', { userId, category: { id: 'electricity', name: 'Electricity' } })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#FFF9C4' }]}>
                        <Zap size={24} color="#FBC02D" />
                    </View>
                    <TranslatedText text="Electricity" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('FASTagRecharge', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
                        <Truck size={24} color="#9B59B6" />
                    </View>
                    <TranslatedText text="FASTag" style={styles.actionLabel} />
                </TouchableOpacity>
            </View>

            <View style={styles.actionsGrid}>
                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('BroadbandRecharge', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
                        <Wifi size={24} color="#3498DB" />
                    </View>
                    <TranslatedText text="Broadband" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('WaterBill', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#E1F5FE' }]}>
                        <Droplets size={24} color="#2980B9" />
                    </View>
                    <TranslatedText text="Water" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('GasBill', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#FBE9E7' }]}>
                        <Flame size={24} color="#E64A19" />
                    </View>
                    <TranslatedText text="Gas" style={styles.actionLabel} />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => navigation.navigate('BillPayment', { userId })}
                >
                    <View style={[styles.actionIcon, { backgroundColor: '#F5F5F5' }]}>
                        <MoreHorizontal size={24} color="#616161" />
                    </View>
                    <TranslatedText text="See All" style={styles.actionLabel} />
                </TouchableOpacity>
            </View>

            {/* People Section */}
            <View style={styles.sectionHeader}>
                <TranslatedText text="People" style={[styles.sectionTitle, { color: colors.text }]} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.peopleScroll}>
                {[
                    { id: 1, name: 'Anjali', color: '#FF5252' },
                    { id: 2, name: 'Rahul', color: '#448AFF' },
                    { id: 3, name: 'Priya', color: '#FF4081' },
                    { id: 4, name: 'Vikram', color: '#7C4DFF' },
                    { id: 5, name: 'Sneha', color: '#00E676' },
                ].map(person => (
                    <TouchableOpacity
                        key={person.id}
                        style={styles.personContainer}
                        onPress={() => navigation.navigate('Payment', {
                            recipient: {
                                name: person.name,
                                color: person.color,
                                phoneNumber: '987654321' + person.id // Mock phone number
                            },
                            senderId: userId
                        })}
                    >
                        <View style={[styles.avatar, { backgroundColor: person.color }]}>
                            <Text style={styles.avatarText}>{person.name[0]}</Text>
                        </View>
                        <Text style={styles.personName}>{person.name}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* SmartPay Loans Section */}
            <View style={styles.sectionHeader}>
                <TranslatedText text="SmartPay Loans" style={[styles.sectionTitle, { color: colors.text }]} />
            </View>
            <View style={{ paddingHorizontal: 20, marginBottom: 25 }}>
                <TouchableOpacity
                    style={{ alignItems: 'center', width: 70 }}
                    onPress={() => navigation.navigate('Loans', { userId })}
                >
                    <View style={[styles.loanIconCircle, { backgroundColor: '#E3F2FD' }]}>
                        <Briefcase size={24} color="#2962FF" />
                    </View>
                    <TranslatedText text="Loan" style={[styles.loanItemTitle, { color: colors.text }]} />
                </TouchableOpacity>
            </View>


            {/* Spending Graph */}
            <View style={styles.sectionHeader}>
                <TranslatedText text="Spending Analytics" style={[styles.sectionTitle, { color: colors.text }]} />
            </View>
            <View style={styles.chartContainer}>
                <View style={[styles.chartPlaceholder, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                    {data?.chartData ? (
                        <View style={styles.chartBars}>
                            {data.chartData.map((item, index) => (
                                <View key={index} style={styles.barItem}>
                                    {/* Tooltip-like value on top if valid */}
                                    {item.value > 10 && (
                                        <Text style={styles.barValueText}>₹{item.amount > 1000 ? (item.amount / 1000).toFixed(1) + 'k' : item.amount}</Text>
                                    )}
                                    <View style={styles.barTrack}>
                                        <LinearGradient
                                            colors={['#6C63FF', '#A78BFA']}
                                            style={[styles.barFill, { height: `${Math.max(item.value, 5)}%` }]}
                                        />
                                    </View>
                                    <TranslatedText text={item.label} style={styles.barLabel} />
                                </View>
                            ))}
                        </View>
                    ) : (
                        <TranslatedText text="Loading Analytics..." style={{ color: '#888' }} />
                    )}
                </View>
            </View>

            {/* Recent Transactions */}
            <View style={styles.section2Header}>
                <TranslatedText text="Recent Transactions" style={[styles.sectionTitle, { color: colors.text }]} />
                <TouchableOpacity>
                    <TranslatedText text="See All" style={[styles.seeAll, { color: colors.primary }]} />
                </TouchableOpacity>
            </View>

            <View style={styles.transactionsList}>
                {data?.recentTransactions.map((tx) => (
                    <View key={tx.id} style={[styles.transactionItem, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
                        <View style={[styles.txIconContainer, { backgroundColor: tx.type === 'income' ? (isDark ? '#1B5E20' : '#E8F5E9') : (isDark ? '#B71C1C' : '#FFEBEE') }]}>
                            {tx.type === 'income' ?
                                <ArrowDownLeft size={20} color={isDark ? '#4CAF50' : '#4CAF50'} /> :
                                <ArrowUpRight size={20} color={isDark ? '#EF5350' : '#F44336'} />
                            }
                        </View>
                        <View style={styles.txDetails}>
                            <Text style={[styles.txTitle, { color: colors.text }]}>{tx.title}</Text>
                            <Text style={styles.txDate}>{tx.date}</Text>
                        </View>
                        <Text style={[styles.txAmount, { color: tx.type === 'income' ? '#4CAF50' : '#F44336' }]}>
                            {tx.type === 'income' ? '+' : '-'}₹{Math.abs(tx.amount).toLocaleString()}
                        </Text>
                    </View>
                ))}
            </View>
            <View style={{ height: 20 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5', // Light Gray background
    },
    loadingContainer: {
        flex: 1,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        color: '#333',
        fontSize: 18,
        marginTop: 10,
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    greeting: {
        color: '#666',
        fontSize: 16,
    },
    userName: {
        color: '#333',
        fontSize: 24,
        fontWeight: 'bold',
    },
    userVpa: {
        color: '#888',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 2,
    },
    headerActions: {
        flexDirection: 'row',
    },
    iconButton: {
        padding: 8,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 12,
    },
    cardContainer: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    balanceCard: {
        backgroundColor: '#2962FF', // Vibrant blue
        borderRadius: 24,
        padding: 24,
        shadowColor: '#2962FF',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    cardTitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 16,
        fontWeight: '500',
    },
    eyeButton: {
        padding: 4,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 8,
    },
    balanceAmount: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 24,
    },
    cardStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(0,0,0,0.2)',
        borderRadius: 16,
        padding: 12,
    },
    verticalLine: {
        width: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
        marginHorizontal: 10,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    statIcon: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    statLabel: {
        color: 'rgba(255,255,255,0.6)',
        fontSize: 12,
    },
    statValue: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    sectionHeader: {
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    section2Header: {
        paddingHorizontal: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        marginTop: 10,
    },
    sectionTitle: {
        color: '#333',
        fontSize: 18,
        fontWeight: 'bold',
    },
    seeAll: {
        color: '#2962FF',
        fontSize: 14,
        fontWeight: '600',
    },
    actionsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    actionButton: {
        alignItems: 'center',
        width: 70,
    },
    actionIcon: {
        width: 60,
        height: 60,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    actionLabel: {
        color: '#444',
        fontSize: 14,
        fontWeight: '500',
    },
    transactionsList: {
        paddingHorizontal: 20,
    },
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF', // White card
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        elevation: 2, // Shadow for light mode
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    txIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    txDetails: {
        flex: 1,
    },
    txTitle: {
        color: '#333',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    txDate: {
        color: '#888',
        fontSize: 12,
    },
    txAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    chartContainer: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    chartPlaceholder: {
        height: 220,
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 20,
        justifyContent: 'center',
        elevation: 2, // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    chartBars: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: '100%',
        paddingBottom: 20,
    },
    barItem: {
        alignItems: 'center',
        flex: 1,
        height: '100%',
        justifyContent: 'flex-end',
    },
    barTrack: {
        width: 12,
        height: '85%',
        backgroundColor: '#F3F4F6',
        borderRadius: 6,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        borderRadius: 6,
    },
    barLabel: {
        color: '#9CA3AF',
        fontSize: 12,
        fontWeight: '500',
        marginTop: 8,
    },
    barValueText: {
        color: '#6B7280',
        fontSize: 10,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    peopleScroll: {
        paddingHorizontal: 20,
        marginBottom: 25,
    },
    personContainer: {
        alignItems: 'center',
        marginRight: 20,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    avatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',

    },
    personName: {
        color: '#444',
        fontSize: 12,
        fontWeight: '500',
    },
    loanItemContainer: {
        alignItems: 'center',
        marginRight: 20,
        width: 70,
    },
    loanIconCircle: {
        width: 56,
        height: 56,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    loanItemTitle: {
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
});
