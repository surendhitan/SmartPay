import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
    FlatList,
    TextInput,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Modal
} from 'react-native';
import {
    ArrowLeft,
    HelpCircle,
    MessageSquare,
    ChevronDown,
    ChevronUp,
    Plus,
    X,
    Send,
    AlertCircle,
    Receipt
} from 'lucide-react-native';
import { API_URL } from '../config';

interface UserHelpCenterScreenProps {
    navigation: any;
    route: any;
}

export default function UserHelpCenterScreen({ navigation, route }: UserHelpCenterScreenProps) {
    const user = route.params?.user || {};
    const userId = user.id;

    const [activeTab, setActiveTab] = useState('faqs'); // faqs, tickets
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // FAQ State
    const [faqs, setFaqs] = useState<any[]>([]);
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

    // Tickets State
    const [tickets, setTickets] = useState<any[]>([]);
    const [ticketModalVisible, setTicketModalVisible] = useState(false);
    const [ticketSubject, setTicketSubject] = useState('');
    const [ticketMessage, setTicketMessage] = useState('');
    const [ticketTransactionId, setTicketTransactionId] = useState('');
    const [ticketIssueType, setTicketIssueType] = useState('general');
    const [ticketPriority, setTicketPriority] = useState('medium');
    const [creatingTicket, setCreatingTicket] = useState(false);
    const [showIssueTypeDropdown, setShowIssueTypeDropdown] = useState(false);
    const [showPriorityDropdown, setShowPriorityDropdown] = useState(false);

    // Issue Types
    const issueTypes = [
        { value: 'general', label: 'General Inquiry', icon: '💬' },
        { value: 'transaction', label: 'Transaction Issue', icon: '💳' },
        { value: 'payment', label: 'Payment Problem', icon: '💰' },
        { value: 'account', label: 'Account Issue', icon: '👤' },
        { value: 'technical', label: 'Technical Problem', icon: '⚙️' },
        { value: 'refund', label: 'Refund Request', icon: '↩️' },
        { value: 'security', label: 'Security Concern', icon: '🔒' },
        { value: 'suggestion', label: 'Suggestion/Feedback', icon: '💡' },
        { value: 'other', label: 'Other', icon: '📝' },
    ];

    // Priority Levels
    const priorityLevels = [
        { value: 'low', label: 'Low', color: '#3498DB', description: 'General question' },
        { value: 'medium', label: 'Medium', color: '#F39C12', description: 'Needs attention' },
        { value: 'high', label: 'High', color: '#E74C3C', description: 'Urgent issue' },
        { value: 'urgent', label: 'Urgent', color: '#C0392B', description: 'Critical problem' },
    ];

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        if (activeTab === 'faqs') {
            await loadFAQs();
        } else {
            await loadMyTickets();
        }
        setLoading(false);
        setRefreshing(false);
    };

    const loadFAQs = async () => {
        try {
            const response = await fetch(`${API_URL}/user/faqs`);
            const data = await response.json();
            if (data.success) {
                // Filter only published in frontend or backend (currently fetching all)
                // Assuming backend returns all, filtering here if needed, or update backend to filter
                setFaqs(data.faqs.filter((f: any) => f.isPublished));
            }
        } catch (error) {
            console.error('Error loading FAQs:', error);
        }
    };

    const loadMyTickets = async () => {
        try {
            const response = await fetch(`${API_URL}/user/tickets/${userId}`);
            const data = await response.json();
            if (data.success) {
                setTickets(data.tickets);
            }
        } catch (error) {
            console.error('Error loading tickets:', error);
        }
    };

    const handleCreateTicket = async () => {
        if (!ticketSubject || !ticketMessage) {
            Alert.alert('Error', 'Please fill in both subject and message');
            return;
        }

        // Validate transaction ID if issue type is transaction-related
        if ((ticketIssueType === 'transaction' || ticketIssueType === 'payment' || ticketIssueType === 'refund') && !ticketTransactionId) {
            Alert.alert('Transaction ID Required', 'Please provide a transaction ID for transaction-related issues');
            return;
        }

        setCreatingTicket(true);
        try {
            const response = await fetch(`${API_URL}/user/tickets`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId,
                    subject: ticketSubject,
                    message: ticketMessage,
                    transactionId: ticketTransactionId || null,
                    issueType: ticketIssueType,
                    priority: ticketPriority
                })
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Success', 'Support ticket created successfully. We will get back to you soon.');
                setTicketModalVisible(false);
                // Reset form
                setTicketSubject('');
                setTicketMessage('');
                setTicketTransactionId('');
                setTicketIssueType('general');
                setTicketPriority('medium');
                loadMyTickets();
            } else {
                Alert.alert('Error', data.message || 'Failed to create ticket');
            }
        } catch (error) {
            console.error('Error creating ticket:', error);
            Alert.alert('Error', 'Failed to create ticket');
        } finally {
            setCreatingTicket(false);
        }
    };

    const TabButton = ({ tab, label, icon: Icon }: any) => (
        <TouchableOpacity
            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab)}
        >
            <Icon size={18} color={activeTab === tab ? '#6C63FF' : '#888'} />
            <Text style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    const FAQItem = ({ item }: any) => (
        <View style={styles.faqCard}>
            <TouchableOpacity
                style={styles.faqHeader}
                onPress={() => setExpandedFaq(expandedFaq === item.id ? null : item.id)}
            >
                <View style={styles.faqTitleContainer}>
                    <Text style={styles.faqCategory}>{item.category}</Text>
                    <Text style={styles.faqQuestion}>{item.question}</Text>
                </View>
                {expandedFaq === item.id ? (
                    <ChevronUp size={20} color="#888" />
                ) : (
                    <ChevronDown size={20} color="#888" />
                )}
            </TouchableOpacity>

            {expandedFaq === item.id && (
                <View style={styles.faqContent}>
                    <Text style={styles.faqAnswer}>{item.answer}</Text>
                </View>
            )}
        </View>
    );

    const TicketItem = ({ item }: any) => {
        const issueType = issueTypes.find(t => t.value === item.issueType) || issueTypes[0];
        const priority = priorityLevels.find(p => p.value === item.priority) || priorityLevels[1];

        return (
            <View style={styles.ticketCard}>
                <View style={styles.ticketHeader}>
                    <View>
                        <Text style={styles.ticketDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                    </View>
                    <View style={[styles.statusBadge, {
                        backgroundColor: item.status === 'open' ? '#E74C3C20' :
                            item.status === 'in_progress' ? '#F39C1220' :
                                item.status === 'resolved' ? '#2ECC7120' : '#95A5A620'
                    }]}>
                        <Text style={[styles.statusText, {
                            color: item.status === 'open' ? '#E74C3C' :
                                item.status === 'in_progress' ? '#F39C12' :
                                    item.status === 'resolved' ? '#2ECC71' : '#95A5A6'
                        }]}>
                            {item.status.toUpperCase().replace('_', ' ')}
                        </Text>
                    </View>
                </View>

                {/* Issue Type and Priority Badges */}
                <View style={styles.ticketBadges}>
                    <View style={styles.badge}>
                        <Text style={styles.badgeEmoji}>{issueType.icon}</Text>
                        <Text style={styles.badgeText}>{issueType.label}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: priority.color + '20' }]}>
                        <Text style={[styles.badgeText, { color: priority.color }]}>
                            {priority.label} Priority
                        </Text>
                    </View>
                </View>

                <Text style={styles.ticketSubject}>{item.subject}</Text>
                <Text style={styles.ticketMessage} numberOfLines={3}>{item.message}</Text>

                {/* Transaction ID if present */}
                {item.transactionId && (
                    <View style={styles.transactionIdContainer}>
                        <Receipt size={14} color="#6C63FF" />
                        <Text style={styles.transactionIdText}>Transaction: {item.transactionId}</Text>
                    </View>
                )}

                <View style={styles.ticketFooter}>
                    <Text style={styles.ticketId}>Ticket ID: #{item.id}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Help Center</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TabButton tab="faqs" label="Knowledge Base" icon={HelpCircle} />
                <TabButton tab="tickets" label="My Tickets" icon={MessageSquare} />
            </View>

            <View style={styles.content}>
                {activeTab === 'faqs' ? (
                    <FlatList
                        data={faqs}
                        renderItem={({ item }) => <FAQItem item={item} />}
                        keyExtractor={item => item.id.toString()}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#6C63FF" />
                        }
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <HelpCircle size={48} color="#333" />
                                <Text style={styles.emptyText}>No FAQs available</Text>
                            </View>
                        }
                    />
                ) : (
                    <>
                        <TouchableOpacity style={styles.addButton} onPress={() => setTicketModalVisible(true)}>
                            <Plus size={20} color="#fff" />
                            <Text style={styles.addButtonText}>New Support Ticket</Text>
                        </TouchableOpacity>
                        <FlatList
                            data={tickets}
                            renderItem={({ item }) => <TicketItem item={item} />}
                            keyExtractor={item => item.id.toString()}
                            contentContainerStyle={styles.listContent}
                            ListEmptyComponent={
                                <View style={styles.emptyState}>
                                    <MessageSquare size={48} color="#333" />
                                    <Text style={styles.emptyText}>No support tickets yet</Text>
                                </View>
                            }
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#6C63FF" />
                            }
                        />
                    </>
                )}
            </View>

            {/* New Ticket Modal */}
            <Modal
                visible={ticketModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setTicketModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.modalContent}
                    >
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Contact Support</Text>
                            <TouchableOpacity onPress={() => setTicketModalVisible(false)}>
                                <X size={24} color="#888" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Issue Type Selector */}
                            <Text style={styles.label}>Issue Type *</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setShowIssueTypeDropdown(!showIssueTypeDropdown)}
                            >
                                <View style={styles.dropdownContent}>
                                    <Text style={styles.dropdownEmoji}>
                                        {issueTypes.find(t => t.value === ticketIssueType)?.icon}
                                    </Text>
                                    <Text style={styles.dropdownText}>
                                        {issueTypes.find(t => t.value === ticketIssueType)?.label}
                                    </Text>
                                </View>
                                <ChevronDown size={20} color="#888" />
                            </TouchableOpacity>

                            {showIssueTypeDropdown && (
                                <View style={styles.dropdownList}>
                                    {issueTypes.map((type) => (
                                        <TouchableOpacity
                                            key={type.value}
                                            style={[
                                                styles.dropdownItem,
                                                ticketIssueType === type.value && styles.dropdownItemActive
                                            ]}
                                            onPress={() => {
                                                setTicketIssueType(type.value);
                                                setShowIssueTypeDropdown(false);
                                            }}
                                        >
                                            <Text style={styles.dropdownItemEmoji}>{type.icon}</Text>
                                            <Text style={[
                                                styles.dropdownItemText,
                                                ticketIssueType === type.value && styles.dropdownItemTextActive
                                            ]}>
                                                {type.label}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            {/* Priority Selector */}
                            <Text style={styles.label}>Priority Level *</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setShowPriorityDropdown(!showPriorityDropdown)}
                            >
                                <View style={styles.dropdownContent}>
                                    <View style={[
                                        styles.priorityDot,
                                        { backgroundColor: priorityLevels.find(p => p.value === ticketPriority)?.color }
                                    ]} />
                                    <Text style={styles.dropdownText}>
                                        {priorityLevels.find(p => p.value === ticketPriority)?.label} Priority
                                    </Text>
                                </View>
                                <ChevronDown size={20} color="#888" />
                            </TouchableOpacity>

                            {showPriorityDropdown && (
                                <View style={styles.dropdownList}>
                                    {priorityLevels.map((priority) => (
                                        <TouchableOpacity
                                            key={priority.value}
                                            style={[
                                                styles.dropdownItem,
                                                ticketPriority === priority.value && styles.dropdownItemActive
                                            ]}
                                            onPress={() => {
                                                setTicketPriority(priority.value);
                                                setShowPriorityDropdown(false);
                                            }}
                                        >
                                            <View style={[styles.priorityDot, { backgroundColor: priority.color }]} />
                                            <View style={{ flex: 1 }}>
                                                <Text style={[
                                                    styles.dropdownItemText,
                                                    ticketPriority === priority.value && styles.dropdownItemTextActive
                                                ]}>
                                                    {priority.label} Priority
                                                </Text>
                                                <Text style={styles.priorityDescription}>{priority.description}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            {/* Transaction ID (conditional) */}
                            {(ticketIssueType === 'transaction' || ticketIssueType === 'payment' || ticketIssueType === 'refund') && (
                                <>
                                    <Text style={styles.label}>
                                        Transaction ID *
                                        <Text style={styles.labelRequired}> (Required for this issue type)</Text>
                                    </Text>
                                    <View style={styles.inputWithIcon}>
                                        <Receipt size={18} color="#6C63FF" />
                                        <TextInput
                                            style={styles.inputWithIconText}
                                            value={ticketTransactionId}
                                            onChangeText={setTicketTransactionId}
                                            placeholder="e.g., TXN123456789"
                                            placeholderTextColor="#666"
                                        />
                                    </View>
                                </>
                            )}

                            {/* Subject */}
                            <Text style={styles.label}>Subject *</Text>
                            <TextInput
                                style={styles.input}
                                value={ticketSubject}
                                onChangeText={setTicketSubject}
                                placeholder="Brief summary of your issue"
                                placeholderTextColor="#666"
                            />

                            {/* Message/Description */}
                            <Text style={styles.label}>
                                {ticketIssueType === 'suggestion' ? 'Your Suggestion' : 'Describe Your Issue'} *
                            </Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={ticketMessage}
                                onChangeText={setTicketMessage}
                                placeholder={
                                    ticketIssueType === 'suggestion'
                                        ? 'Share your ideas to help us improve...'
                                        : 'Please provide as much detail as possible to help us resolve your issue quickly...'
                                }
                                placeholderTextColor="#666"
                                multiline
                                textAlignVertical="top"
                            />

                            {/* Help Text */}
                            <View style={styles.helpBox}>
                                <AlertCircle size={16} color="#6C63FF" />
                                <Text style={styles.helpText}>
                                    Our support team typically responds within 24 hours
                                </Text>
                            </View>

                            {/* Submit Button */}
                            <TouchableOpacity
                                style={[styles.saveButton, creatingTicket && styles.saveButtonDisabled]}
                                onPress={handleCreateTicket}
                                disabled={creatingTicket}
                            >
                                <Send size={20} color="#fff" />
                                <Text style={styles.saveButtonText}>
                                    {creatingTicket ? 'Submitting...' : 'Submit Ticket'}
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    tabs: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    tabButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
    },
    tabButtonActive: {
        backgroundColor: '#6C63FF20',
        borderWidth: 1,
        borderColor: '#6C63FF',
    },
    tabButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888',
    },
    tabButtonTextActive: {
        color: '#6C63FF',
    },
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 12,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
        marginBottom: 16,
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    listContent: {
        paddingBottom: 40,
        gap: 12,
    },
    faqCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        overflow: 'hidden',
    },
    faqHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    faqTitleContainer: {
        flex: 1,
        marginRight: 12,
    },
    faqCategory: {
        fontSize: 12,
        color: '#6C63FF',
        marginBottom: 4,
        fontWeight: '600',
    },
    faqQuestion: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '500',
    },
    faqContent: {
        padding: 16,
        paddingTop: 0,
        borderTopWidth: 1,
        borderTopColor: '#2A2A2A',
    },
    faqAnswer: {
        fontSize: 14,
        color: '#CCC',
        marginTop: 12,
        lineHeight: 20,
    },
    ticketCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
    },
    ticketHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    ticketDate: {
        fontSize: 12,
        color: '#888',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    statusText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    ticketSubject: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    ticketMessage: {
        fontSize: 14,
        color: '#ccc',
        marginBottom: 12,
    },
    ticketFooter: {
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingTop: 12,
    },
    ticketId: {
        fontSize: 12,
        color: '#666',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 60,
    },
    emptyText: {
        color: '#666',
        fontSize: 16,
        marginTop: 12,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '80%',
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
        color: '#fff',
    },
    label: {
        fontSize: 14,
        color: '#ccc',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 14,
        color: '#fff',
        marginBottom: 16,
    },
    textArea: {
        height: 120,
        textAlignVertical: 'top',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#6C63FF',
        padding: 16,
        borderRadius: 12,
        gap: 8,
        marginTop: 20,
    },
    saveButtonDisabled: {
        backgroundColor: '#6C63FF80',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    // New Styles for Enhanced Ticket System
    ticketBadges: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
        flexWrap: 'wrap',
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 6,
    },
    badgeEmoji: {
        fontSize: 14,
    },
    badgeText: {
        fontSize: 12,
        color: '#ccc',
        fontWeight: '600',
    },
    transactionIdContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#6C63FF15',
        padding: 10,
        borderRadius: 8,
        marginBottom: 12,
    },
    transactionIdText: {
        fontSize: 12,
        color: '#6C63FF',
        fontWeight: '600',
    },
    dropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
    },
    dropdownContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dropdownEmoji: {
        fontSize: 18,
    },
    dropdownText: {
        fontSize: 15,
        color: '#fff',
        fontWeight: '500',
    },
    dropdownList: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        marginBottom: 16,
        overflow: 'hidden',
    },
    dropdownItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 14,
        gap: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    dropdownItemActive: {
        backgroundColor: '#6C63FF20',
    },
    dropdownItemEmoji: {
        fontSize: 18,
    },
    dropdownItemText: {
        fontSize: 14,
        color: '#ccc',
        fontWeight: '500',
    },
    dropdownItemTextActive: {
        color: '#6C63FF',
    },
    priorityDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 4,
    },
    priorityDescription: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    labelRequired: {
        fontSize: 12,
        color: '#F39C12',
        fontStyle: 'italic',
    },
    inputWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 14,
        marginBottom: 16,
        gap: 10,
    },
    inputWithIconText: {
        flex: 1,
        color: '#fff',
        fontSize: 15,
    },
    helpBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#6C63FF15',
        padding: 12,
        borderRadius: 10,
        gap: 10,
        marginBottom: 16,
    },
    helpText: {
        flex: 1,
        fontSize: 13,
        color: '#6C63FF',
        lineHeight: 18,
    },
});
