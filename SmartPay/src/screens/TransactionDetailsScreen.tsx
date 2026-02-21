import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
    SafeAreaView,
    StatusBar
} from 'react-native';
import {
    ArrowLeft,
    CheckCircle,
    AlertCircle,
    Copy,
    Share2,
    Wallet,
    Calendar,
    Hash,
    User,
    ArrowDownLeft,
    ArrowUpRight
} from 'lucide-react-native';

interface TransactionDetailsScreenProps {
    navigation: any;
    route: any;
}

export default function TransactionDetailsScreen({ navigation, route }: TransactionDetailsScreenProps) {
    const { transaction } = route.params;

    if (!transaction) {
        return (
            <View style={styles.container}>
                <Text style={styles.errorText}>Transaction details not available.</Text>
            </View>
        );
    }

    const copyToClipboard = (text: string) => {
        Alert.alert('Copied', `Transaction ID: ${text} copied to clipboard`);
    };

    const isIncome = transaction.type === 'income';
    const isSuccess = transaction.status === 'completed';
    const isFailed = transaction.status === 'failed';

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Transaction Details</Text>
                <TouchableOpacity style={styles.shareButton} onPress={() => Alert.alert('Share', 'Sharing receipt...')}>
                    <Share2 size={24} color="#333" />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Status Card */}
                <View style={styles.statusCard}>
                    <View style={[
                        styles.iconContainer,
                        { backgroundColor: isSuccess ? '#E8F5E9' : isFailed ? '#FFEBEE' : '#FFF3E0' }
                    ]}>
                        {isSuccess ? (
                            <CheckCircle size={48} color="#4CAF50" />
                        ) : isFailed ? (
                            <AlertCircle size={48} color="#F44336" />
                        ) : (
                            <AlertCircle size={48} color="#FF9800" />
                        )}
                    </View>
                    <Text style={styles.amountText}>
                        {isIncome ? '+' : '-'}₹{parseFloat(transaction.amount).toLocaleString('en-IN')}
                    </Text>
                    <Text style={[
                        styles.statusText,
                        { color: isSuccess ? '#4CAF50' : isFailed ? '#F44336' : '#FF9800' }
                    ]}>
                        Payment {isSuccess ? 'Successful' : transaction.status}
                    </Text>
                    <Text style={styles.dateText}>
                        {new Date(transaction.createdAt).toLocaleString('en-IN', {
                            day: 'numeric', month: 'long', year: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                        })}
                    </Text>
                </View>

                {/* Details Section */}
                <View style={styles.detailsContainer}>
                    <Text style={styles.sectionTitle}>Transaction Info</Text>

                    {/* Transaction ID */}
                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <Hash size={20} color="#666" />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={styles.detailLabel}>Transaction ID</Text>
                            <View style={styles.copyContainer}>
                                <Text style={styles.detailValue}>{transaction.transactionId}</Text>
                                <TouchableOpacity onPress={() => copyToClipboard(transaction.transactionId)}>
                                    <Copy size={16} color="#6C63FF" />
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Payment Payment */}
                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <Wallet size={20} color="#666" />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={styles.detailLabel}>Payment Mode</Text>
                            <Text style={styles.detailValue}>{transaction.paymentMethod || 'Wallet'}</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Sender / Receiver Info */}
                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <User size={20} color="#666" />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={styles.detailLabel}>From</Text>
                            <Text style={styles.detailValue}>
                                {transaction.type === 'expense' ? 'You' : (transaction.senderName || 'Unknown User')}
                            </Text>
                            {transaction.type === 'income' && transaction.senderVpa && (
                                <Text style={styles.subValue}>{transaction.senderVpa}</Text>
                            )}
                        </View>
                    </View>

                    <View style={styles.detailRow}>
                        <View style={styles.detailIcon}>
                            <User size={20} color="#666" />
                        </View>
                        <View style={styles.detailContent}>
                            <Text style={styles.detailLabel}>To</Text>
                            <Text style={styles.detailValue}>
                                {transaction.type === 'income' ? 'You' : (transaction.recipientName || 'External User')}
                            </Text>
                            {transaction.type === 'expense' && transaction.recipientVpa && (
                                <Text style={styles.subValue}>{transaction.recipientVpa}</Text>
                            )}
                        </View>
                    </View>

                    {/* Note if exists */}
                    {transaction.note && (
                        <>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <View style={styles.detailIcon}>
                                    <View style={{ width: 20 }} />
                                </View>
                                <View style={styles.detailContent}>
                                    <Text style={styles.detailLabel}>Note</Text>
                                    <Text style={styles.noteText}>"{transaction.note}"</Text>
                                </View>
                            </View>
                        </>
                    )}
                </View>

                {/* Footer Action */}
                <TouchableOpacity
                    style={styles.helpButton}
                    onPress={() => navigation.navigate('UserHelpCenter')}
                >
                    <AlertCircle size={20} color="#666" />
                    <Text style={styles.helpText}>Report an issue with this transaction</Text>
                </TouchableOpacity>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F7',
    },
    errorText: {
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
        color: '#666',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
    },
    backButton: {
        padding: 5,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    shareButton: {
        padding: 5,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    statusCard: {
        backgroundColor: '#fff',
        alignItems: 'center',
        paddingVertical: 30,
        marginBottom: 15,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    amountText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    statusText: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 8,
    },
    dateText: {
        fontSize: 14,
        color: '#888',
    },
    detailsContainer: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        borderRadius: 16,
        padding: 20,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    detailIcon: {
        width: 40,
        alignItems: 'center',
        marginRight: 10,
    },
    detailContent: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
    },
    subValue: {
        fontSize: 14,
        color: '#888',
        marginTop: 2,
    },
    copyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    divider: {
        height: 1,
        backgroundColor: '#F0F0F0',
        marginVertical: 10,
    },
    noteText: {
        fontSize: 15,
        fontStyle: 'italic',
        color: '#555',
        backgroundColor: '#F9F9F9',
        padding: 10,
        marginTop: 5,
        borderRadius: 8,
    },
    helpButton: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 30,
        gap: 10,
    },
    helpText: {
        fontSize: 14,
        color: '#666',
        textDecorationLine: 'underline',
    },
});
