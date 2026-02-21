import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { ArrowUpRight, ArrowDownLeft, Filter, Calendar } from 'lucide-react-native';
import { API_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';

interface AdminTransactionsScreenProps {
    navigation: any;
    route: any;
}

export default function AdminTransactionsScreen({ navigation, route }: AdminTransactionsScreenProps) {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

    const fetchTransactions = async () => {
        try {
            console.log('ðŸ”— Fetching transactions from:', `${API_URL}/admin/transactions`);

            const response = await fetch(`${API_URL}/admin/transactions`);
            const data = await response.json();

            console.log('ðŸ’³ Transactions response:', data);

            if (data.success) {
                setTransactions(data.transactions);
            } else {
                console.error('Failed to fetch transactions:', data.message);
                setTransactions([]);
            }
        } catch (error) {
            console.error('âŒ Error fetching transactions:', error);
            setTransactions([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchTransactions();
    };

    const filteredTransactions = transactions.filter((t) => {
        if (filter === 'all') return true;
        return t.type === filter;
    });

    const totalIncome = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TranslatedText text="All Transactions" style={styles.headerTitle} />
                <TouchableOpacity style={styles.filterButton}>
                    <Calendar size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Summary Cards */}
            <View style={styles.summaryContainer}>
                <View style={[styles.summaryCard, { backgroundColor: '#2ECC71' }]}>
                    <ArrowDownLeft size={20} color="#fff" />
                    <Text style={styles.summaryAmount}>₹{totalIncome.toLocaleString('en-IN')}</Text>
                    <TranslatedText text="Total Income" style={styles.summaryLabel} />
                </View>

                <View style={[styles.summaryCard, { backgroundColor: '#E74C3C' }]}>
                    <ArrowUpRight size={20} color="#fff" />
                    <Text style={styles.summaryAmount}>₹{totalExpense.toLocaleString('en-IN')}</Text>
                    <TranslatedText text="Total Expense" style={styles.summaryLabel} />
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
                    onPress={() => setFilter('all')}
                >
                    <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
                        <TranslatedText text="All" /> ({transactions.length})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterTab, filter === 'income' && styles.filterTabActive]}
                    onPress={() => setFilter('income')}
                >
                    <Text style={[styles.filterText, filter === 'income' && styles.filterTextActive]}>
                        <TranslatedText text="Income" /> ({transactions.filter(t => t.type === 'income').length})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterTab, filter === 'expense' && styles.filterTabActive]}
                    onPress={() => setFilter('expense')}
                >
                    <Text style={[styles.filterText, filter === 'expense' && styles.filterTextActive]}>
                        <TranslatedText text="Expense" /> ({transactions.filter(t => t.type === 'expense').length})
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Transactions List */}
            <ScrollView
                style={styles.transactionsList}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {filteredTransactions.map((transaction) => (
                    <View key={transaction.id} style={styles.transactionItem}>
                        <View
                            style={[
                                styles.transactionIcon,
                                {
                                    backgroundColor: transaction.type === 'income' ? '#2ECC7120' : '#E74C3C20',
                                },
                            ]}
                        >
                            {transaction.type === 'income' ? (
                                <ArrowDownLeft size={24} color="#2ECC71" />
                            ) : (
                                <ArrowUpRight size={24} color="#E74C3C" />
                            )}
                        </View>

                        <View style={styles.transactionDetails}>
                            <Text style={styles.transactionUser}>{transaction.user}</Text>
                            <Text style={styles.transactionTitle}>{transaction.title}</Text>
                            <Text style={styles.transactionVpa}>{transaction.vpa}</Text>
                        </View>

                        <View style={styles.transactionRight}>
                            <Text
                                style={[
                                    styles.transactionAmount,
                                    { color: transaction.type === 'income' ? '#2ECC71' : '#E74C3C' },
                                ]}
                            >
                                {transaction.type === 'income' ? '+' : '-'}â‚¹{transaction.amount.toLocaleString('en-IN')}
                            </Text>
                            <Text style={styles.transactionDate}>{transaction.date}</Text>
                        </View>
                    </View>
                ))}

                {filteredTransactions.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <TranslatedText text="No transactions found" style={styles.emptyText} />
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    filterButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    summaryContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 16,
        marginBottom: 20,
    },
    summaryCard: {
        flex: 1,
        padding: 16,
        borderRadius: 16,
    },
    summaryAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 8,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#fff',
        opacity: 0.9,
        marginTop: 4,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    filterTab: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 12,
        backgroundColor: '#1E1E1E',
        alignItems: 'center',
    },
    filterTabActive: {
        backgroundColor: '#6C63FF',
    },
    filterText: {
        fontSize: 13,
        color: '#888',
        fontWeight: '600',
    },
    filterTextActive: {
        color: '#fff',
    },
    transactionsList: {
        flex: 1,
        paddingHorizontal: 20,
    },
    transactionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
    },
    transactionIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionDetails: {
        flex: 1,
        marginLeft: 12,
    },
    transactionUser: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    transactionTitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    transactionVpa: {
        fontSize: 11,
        color: '#666',
        marginTop: 2,
    },
    transactionRight: {
        alignItems: 'flex-end',
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    transactionDate: {
        fontSize: 11,
        color: '#666',
        marginTop: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#888',
    },
});
