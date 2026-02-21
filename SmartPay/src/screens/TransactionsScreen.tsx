import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    StatusBar,
    Modal,
    TouchableWithoutFeedback,
    Share,
    Alert,
    TextInput
} from 'react-native';
import {
    ArrowUpRight,
    ArrowDownLeft,
    Filter,
    Search,
    X,
    Copy,
    CheckCircle,
    Clock,
    AlertCircle,
    Wallet,
    CreditCard,
    Trash2
} from 'lucide-react-native';
import { API_URL } from '../config';
import { generateAndShareReceipt } from '../utils/receiptGenerator';
import * as Clipboard from 'expo-clipboard';

interface TransactionsScreenProps {
    navigation: any;
    route: any;
}

import { useTheme } from '../context/ThemeContext';

export default function TransactionsScreen({ navigation, route }: TransactionsScreenProps) {
    const { colors, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');
    const [selectedTransaction, setSelectedTransaction] = useState<any | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    const [searchVisible, setSearchVisible] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [userName, setUserName] = useState('User');
    const userId = route.params?.userId || 1;

    const openTransactionDetails = (transaction: any) => {
        setSelectedTransaction(transaction);
        setModalVisible(true);
    };

    const copyToClipboard = async (text: string) => {
        try {
            await Clipboard.setStringAsync(text);
            Alert.alert('Copied', `Transaction ID copied to clipboard`);
        } catch (error) {
            console.error('Copy error:', error);
            Alert.alert('Error', 'Failed to copy to clipboard');
        }
    };

    const handleShareReceipt = async () => {
        if (!selectedTransaction) return;

        // Close modal first
        setModalVisible(false);

        // Show format selection dialog
        Alert.alert(
            'Share Receipt',
            'Choose format to share:',
            [
                {
                    text: 'PDF',
                    onPress: async () => {
                        try {
                            await generateAndShareReceipt(selectedTransaction, userName, 'pdf');
                        } catch (error: any) {
                            Alert.alert(
                                'Error',
                                error.message || 'Failed to generate PDF receipt. Please try again.'
                            );
                        }
                    }
                },
                {
                    text: 'PNG Image',
                    onPress: async () => {
                        try {
                            await generateAndShareReceipt(selectedTransaction, userName, 'png');
                        } catch (error: any) {
                            Alert.alert(
                                'Error',
                                error.message || 'Failed to generate PNG receipt. Please try again.'
                            );
                        }
                    }
                },
                {
                    text: 'Cancel',
                    style: 'cancel'
                }
            ],
            { cancelable: true }
        );
    };

    const fetchTransactions = async () => {
        try {
            const response = await fetch(`${API_URL}/payment/transactions?userId=${userId}`);
            const data = await response.json();
            setTransactions(data.transactions || []);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchUserName = async () => {
        try {
            const response = await fetch(`${API_URL}/user/profile/${userId}`);
            const data = await response.json();
            if (data.success && data.user) {
                setUserName(data.user.fullName || 'User');
            }
        } catch (error) {
            console.error('Error fetching user name:', error);
        }
    };

    const clearAllTransactions = () => {
        Alert.alert(
            'Clear History',
            'Are you sure you want to delete all transaction history? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            const response = await fetch(`${API_URL}/payment/transactions/clear`, {
                                method: 'DELETE',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ userId }),
                            });
                            const data = await response.json();
                            if (data.success) {
                                setTransactions([]);
                                Alert.alert('Success', 'Transaction history cleared');
                            } else {
                                Alert.alert('Error', data.message || 'Failed to clear history');
                            }
                        } catch (error) {
                            console.error('Clear error:', error);
                            Alert.alert('Error', 'Failed to connect to server');
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    useEffect(() => {
        fetchTransactions();
        fetchUserName();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchTransactions();
    };

    const filteredTransactions = transactions.filter((t) => {
        const matchesFilter = filter === 'all' || t.type === filter;
        const matchesSearch = searchQuery === '' ||
            t.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.amount?.toString().includes(searchQuery) ||
            (t.note && t.note?.toLowerCase().includes(searchQuery.toLowerCase()));

        return matchesFilter && matchesSearch;
    });

    const totalIncome = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const totalExpense = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

            {/* Header */}
            <View style={styles.header}>
                {searchVisible ? (
                    <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
                        <Search size={20} color={colors.textSecondary} style={{ marginRight: 10 }} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder="Search by name, amount or note..."
                            placeholderTextColor={colors.textTertiary}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            autoFocus
                        />
                        <TouchableOpacity onPress={() => {
                            setSearchVisible(false);
                            setSearchQuery('');
                        }}>
                            <X size={24} color={colors.text} />
                        </TouchableOpacity>
                    </View>
                ) : (
                    <>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Transactions</Text>
                        <View style={styles.headerActions}>
                            <TouchableOpacity onPress={clearAllTransactions} style={styles.iconButton}>
                                <Trash2 size={24} color="#F44336" />
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.card }]} onPress={() => setSearchVisible(true)}>
                                <Search size={20} color={colors.text} />
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>

            {/* Summary Cards */}
            <View style={styles.summaryContainer}>
                <View style={[styles.summaryCard, { backgroundColor: '#4CAF50' }]}>
                    <ArrowDownLeft size={20} color="#fff" />
                    <Text style={styles.summaryAmount}>₹{totalIncome.toLocaleString('en-IN')}</Text>
                    <Text style={styles.summaryLabel}>Total Income</Text>
                </View>

                <View style={[styles.summaryCard, { backgroundColor: '#F44336' }]}>
                    <ArrowUpRight size={20} color="#fff" />
                    <Text style={styles.summaryAmount}>₹{totalExpense.toLocaleString('en-IN')}</Text>
                    <Text style={styles.summaryLabel}>Total Expense</Text>
                </View>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterContainer}>
                <TouchableOpacity
                    style={[styles.filterTab, filter === 'all' && styles.filterTabActive, { backgroundColor: filter === 'all' ? '#00BAF2' : colors.card, borderColor: colors.border }]}
                    onPress={() => setFilter('all')}
                >
                    <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive, filter !== 'all' && { color: colors.textSecondary }]}>
                        All
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterTab, filter === 'income' && styles.filterTabActive, { backgroundColor: filter === 'income' ? '#00BAF2' : colors.card, borderColor: colors.border }]}
                    onPress={() => setFilter('income')}
                >
                    <Text style={[styles.filterText, filter === 'income' && styles.filterTextActive, filter !== 'income' && { color: colors.textSecondary }]}>
                        Income
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.filterTab, filter === 'expense' && styles.filterTabActive, { backgroundColor: filter === 'expense' ? '#00BAF2' : colors.card, borderColor: colors.border }]}
                    onPress={() => setFilter('expense')}
                >
                    <Text style={[styles.filterText, filter === 'expense' && styles.filterTextActive, filter !== 'expense' && { color: colors.textSecondary }]}>
                        Expense
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Transactions List */}
            <ScrollView
                style={styles.transactionsList}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
                }
            >
                {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((transaction) => (
                        <TouchableOpacity
                            key={transaction.id}
                            style={[styles.transactionItem, { backgroundColor: colors.card, borderColor: colors.border, shadowColor: colors.shadow }]}
                            onPress={() => openTransactionDetails(transaction)}
                        >
                            <View
                                style={[
                                    styles.transactionIcon,
                                    {
                                        backgroundColor: transaction.type === 'income' ? '#E8F5E9' : '#FFEBEE',
                                    },
                                ]}
                            >
                                {transaction.type === 'income' ? (
                                    <ArrowDownLeft size={24} color="#4CAF50" />
                                ) : (
                                    <ArrowUpRight size={24} color="#F44336" />
                                )}
                            </View>

                            <View style={styles.transactionDetails}>
                                <Text style={[styles.transactionTitle, { color: colors.text }]}>{transaction.title}</Text>
                                <Text style={styles.transactionDate}>
                                    {new Date(transaction.createdAt).toLocaleDateString('en-IN', {
                                        day: 'numeric', month: 'short', year: 'numeric'
                                    })}
                                </Text>
                            </View>

                            <View style={styles.transactionRight}>
                                <Text
                                    style={[
                                        styles.transactionAmount,
                                        { color: transaction.type === 'income' ? '#4CAF50' : '#F44336' },
                                    ]}
                                >
                                    {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount}
                                </Text>
                                <Text style={styles.transactionType}>
                                    {transaction.type === 'income' ? 'Credit' : 'Debit'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No transactions found</Text>
                    </View>
                )}
            </ScrollView>


            {/* Transaction Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]} />
                </TouchableWithoutFeedback>

                <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                    {selectedTransaction && (
                        <>
                            <View style={styles.modalHeader}>
                                <Text style={[styles.modalTitle, { color: colors.text }]}>Transaction Details</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <X size={24} color={colors.text} />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.amountSection}>
                                <Text style={[styles.detailAmount, { color: colors.text }]}>
                                    ₹{selectedTransaction.amount}
                                </Text>
                                <View style={[
                                    styles.statusBadge,
                                    { backgroundColor: selectedTransaction.status !== 'failed' ? '#E8F5E9' : '#FFEBEE' }
                                ]}>
                                    {selectedTransaction.status !== 'failed' ? (
                                        <CheckCircle size={14} color="#4CAF50" />
                                    ) : (
                                        <AlertCircle size={14} color="#F44336" />
                                    )}
                                    <Text style={[
                                        styles.statusText,
                                        { color: selectedTransaction.status !== 'failed' ? '#4CAF50' : '#F44336' }
                                    ]}>
                                        {selectedTransaction.status === 'completed' ? 'Successful' : selectedTransaction.status}
                                    </Text>
                                </View>
                            </View>

                            <Text style={styles.paymentTime}>
                                {new Date(selectedTransaction.createdAt).toLocaleString('en-IN', {
                                    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                            </Text>

                            <View style={styles.divider} />

                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Payment ID</Text>
                                <View style={styles.copyRow}>
                                    <Text style={styles.detailValue}>{selectedTransaction.transactionId}</Text>
                                    <TouchableOpacity onPress={() => copyToClipboard(selectedTransaction.transactionId)}>
                                        <Copy size={16} color="#6C63FF" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>From</Text>
                                <Text style={styles.detailValue}>
                                    {selectedTransaction.type === 'expense' ? 'You' : (selectedTransaction.senderName || 'Unknown User')}
                                </Text>
                            </View>

                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>To</Text>
                                <Text style={styles.detailValue}>
                                    {selectedTransaction.type === 'income' ? 'You' : (selectedTransaction.recipientName || 'External User')}
                                </Text>
                            </View>

                            <View style={styles.detailRow}>
                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Payment Type</Text>
                                <View style={styles.methodRow}>
                                    <Wallet size={16} color={colors.textSecondary} />
                                    <Text style={[styles.detailValue, { color: colors.text }]}>{selectedTransaction.paymentMethod || 'Wallet'}</Text>
                                </View>
                            </View>

                            {selectedTransaction.note && (
                                <View style={styles.noteSection}>
                                    <Text style={styles.detailLabel}>Note</Text>
                                    <Text style={styles.noteText}>{selectedTransaction.note}</Text>
                                </View>
                            )}

                            <TouchableOpacity
                                style={styles.shareButton}
                                onPress={handleShareReceipt}
                            >
                                <Text style={styles.shareButtonText}>Share Receipt</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </Modal>
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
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
        color: '#333',
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconButton: {
        padding: 8,
    },
    searchButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F5F5F5',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    searchContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 45,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#333',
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
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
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
        backgroundColor: '#FFF',
        alignItems: 'center',
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
        borderWidth: 1,
        borderColor: '#EEE',
    },
    filterTabActive: {
        backgroundColor: '#00BAF2',
        borderColor: '#00BAF2',
    },
    filterText: {
        fontSize: 14,
        color: '#666',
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
        backgroundColor: '#FFF',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        borderWidth: 1,
        borderColor: '#EEF2F5',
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
    transactionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    transactionDate: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    transactionRight: {
        alignItems: 'flex-end',
    },
    transactionAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    transactionType: {
        fontSize: 12,
        color: '#888',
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: '80%',
        elevation: 10,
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
        color: '#333',
    },
    amountSection: {
        alignItems: 'center',
        marginBottom: 8,
    },
    detailAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    paymentTime: {
        textAlign: 'center',
        color: '#888',
        fontSize: 14,
        marginBottom: 24,
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginBottom: 24,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    detailLabel: {
        fontSize: 14,
        color: '#888',
    },
    detailValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        maxWidth: '60%',
        textAlign: 'right',
    },
    copyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    methodRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    noteSection: {
        backgroundColor: '#F9F9F9',
        padding: 12,
        borderRadius: 12,
        marginBottom: 24,
    },
    noteText: {
        fontSize: 14,
        color: '#333',
        marginTop: 4,
        fontStyle: 'italic',
    },
    shareButton: {
        backgroundColor: '#6C63FF',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
    },
    shareButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
