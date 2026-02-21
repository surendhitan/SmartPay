import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    RefreshControl,
    Modal,
    FlatList
} from 'react-native';
import {
    ArrowLeft,
    HelpCircle,
    Plus,
    Edit2,
    Trash2,
    MessageSquare,
    CheckCircle,
    X,
    ChevronDown,
    ChevronUp,
    Search
} from 'lucide-react-native';
import { API_URL } from '../config';

interface AdminHelpCenterScreenProps {
    navigation: any;
    route: any;
}

export default function AdminHelpCenterScreen({ navigation, route }: AdminHelpCenterScreenProps) {
    const admin = route.params?.user || {};

    const [activeTab, setActiveTab] = useState('faqs'); // faqs, tickets
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // FAQ State
    const [faqs, setFaqs] = useState<any[]>([]);
    const [faqModalVisible, setFaqModalVisible] = useState(false);
    const [editingFaq, setEditingFaq] = useState<any>(null);
    const [faqQuestion, setFaqQuestion] = useState('');
    const [faqAnswer, setFaqAnswer] = useState('');
    const [faqCategory, setFaqCategory] = useState('');
    const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

    // Tickets State
    const [tickets, setTickets] = useState<any[]>([]);

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        if (activeTab === 'faqs') {
            await loadFAQs();
        } else {
            await loadTickets();
        }
        setLoading(false);
        setRefreshing(false);
    };

    const loadFAQs = async () => {
        try {
            const response = await fetch(`${API_URL}/admin/faqs`);
            const data = await response.json();
            if (data.success) {
                setFaqs(data.faqs);
            }
        } catch (error) {
            console.error('Error loading FAQs:', error);
        }
    };

    const loadTickets = async () => {
        try {
            const response = await fetch(`${API_URL}/admin/support-tickets`);
            const data = await response.json();
            if (data.success) {
                setTickets(data.tickets);
            }
        } catch (error) {
            console.error('Error loading tickets:', error);
        }
    };

    const handleSaveFAQ = async () => {
        if (!faqQuestion || !faqAnswer) {
            Alert.alert('Error', 'Please fill all fields');
            return;
        }

        try {
            const url = editingFaq
                ? `${API_URL}/admin/faqs/${editingFaq.id}`
                : `${API_URL}/admin/faqs`;

            const method = editingFaq ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: faqQuestion,
                    answer: faqAnswer,
                    category: faqCategory || 'General',
                    isPublished: true
                })
            });

            const data = await response.json();
            if (data.success) {
                Alert.alert('Success', `FAQ ${editingFaq ? 'updated' : 'created'} successfully`);
                setFaqModalVisible(false);
                resetFaqForm();
                loadFAQs();
            } else {
                Alert.alert('Error', data.message || 'Failed to save FAQ');
            }
        } catch (error) {
            console.error('Error saving FAQ:', error);
            Alert.alert('Error', 'Failed to save FAQ');
        }
    };

    const handleDeleteFAQ = (id: number) => {
        Alert.alert(
            'Delete FAQ',
            'Are you sure you want to delete this FAQ?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_URL}/admin/faqs/${id}`, {
                                method: 'DELETE'
                            });
                            if (response.ok) {
                                loadFAQs();
                            }
                        } catch (error) {
                            console.error('Error deleting FAQ:', error);
                        }
                    }
                }
            ]
        );
    };

    const resetFaqForm = () => {
        setEditingFaq(null);
        setFaqQuestion('');
        setFaqAnswer('');
        setFaqCategory('');
    };

    const openFaqModal = (faq: any = null) => {
        if (faq) {
            setEditingFaq(faq);
            setFaqQuestion(faq.question);
            setFaqAnswer(faq.answer);
            setFaqCategory(faq.category);
        } else {
            resetFaqForm();
        }
        setFaqModalVisible(true);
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
                    <View style={styles.faqActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={() => openFaqModal(item)}>
                            <Edit2 size={16} color="#6C63FF" />
                            <Text style={styles.actionText}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton} onPress={() => handleDeleteFAQ(item.id)}>
                            <Trash2 size={16} color="#E74C3C" />
                            <Text style={[styles.actionText, { color: '#E74C3C' }]}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );

    const TicketItem = ({ item }: any) => (
        <View style={styles.ticketCard}>
            <View style={styles.ticketHeader}>
                <View>
                    <Text style={styles.ticketUser}>{item.userName || item.userEmail || 'Unknown User'}</Text>
                    <Text style={styles.ticketDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={[styles.statusBadge, {
                    backgroundColor: item.status === 'open' ? '#E74C3C20' : '#2ECC7120'
                }]}>
                    <Text style={[styles.statusText, {
                        color: item.status === 'open' ? '#E74C3C' : '#2ECC71'
                    }]}>
                        {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>
            <Text style={styles.ticketSubject}>{item.subject}</Text>
            <Text style={styles.ticketMessage} numberOfLines={2}>{item.message}</Text>
        </View>
    );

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
                <TabButton tab="faqs" label="Manage FAQs" icon={HelpCircle} />
                <TabButton tab="tickets" label="Support Tickets" icon={MessageSquare} />
            </View>

            <View style={styles.content}>
                {activeTab === 'faqs' ? (
                    <>
                        <TouchableOpacity style={styles.addButton} onPress={() => openFaqModal()}>
                            <Plus size={20} color="#fff" />
                            <Text style={styles.addButtonText}>Add New FAQ</Text>
                        </TouchableOpacity>
                        <FlatList
                            data={faqs}
                            renderItem={({ item }) => <FAQItem item={item} />}
                            keyExtractor={item => item.id.toString()}
                            contentContainerStyle={styles.listContent}
                            refreshControl={
                                <RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor="#6C63FF" />
                            }
                        />
                    </>
                ) : (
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
                )}
            </View>

            {/* Edit/Create FAQ Modal */}
            <Modal
                visible={faqModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setFaqModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>{editingFaq ? 'Edit FAQ' : 'New FAQ'}</Text>
                            <TouchableOpacity onPress={() => setFaqModalVisible(false)}>
                                <X size={24} color="#888" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Category</Text>
                        <TextInput
                            style={styles.input}
                            value={faqCategory}
                            onChangeText={setFaqCategory}
                            placeholder="e.g. Account, Payments"
                            placeholderTextColor="#666"
                        />

                        <Text style={styles.label}>Question</Text>
                        <TextInput
                            style={styles.input}
                            value={faqQuestion}
                            onChangeText={setFaqQuestion}
                            placeholder="Enter question"
                            placeholderTextColor="#666"
                        />

                        <Text style={styles.label}>Answer</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={faqAnswer}
                            onChangeText={setFaqAnswer}
                            placeholder="Enter answer"
                            placeholderTextColor="#666"
                            multiline
                            textAlignVertical="top"
                        />

                        <TouchableOpacity style={styles.saveButton} onPress={handleSaveFAQ}>
                            <CheckCircle size={20} color="#fff" />
                            <Text style={styles.saveButtonText}>Save FAQ</Text>
                        </TouchableOpacity>
                    </View>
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
    faqActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 16,
        marginTop: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionText: {
        fontSize: 14,
        color: '#6C63FF',
        fontWeight: '500',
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
    ticketUser: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#fff',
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
        color: '#888',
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
        height: '80%',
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
        marginTop: 'auto',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
