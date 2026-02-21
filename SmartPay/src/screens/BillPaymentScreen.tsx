import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Modal,
    FlatList,
    Dimensions
} from 'react-native';
import {
    ArrowLeft,
    Zap,
    Smartphone,
    Tv,
    Truck,
    Wifi,
    CheckCircle2,
    ShieldCheck,
    ChevronDown,
    Search,
    X,
    Droplets,
    Flame
} from 'lucide-react-native';
import { API_URL } from '../config';

interface BillPaymentScreenProps {
    navigation: any;
    route: any;
}

const BILL_CATEGORIES = [
    { id: 'mobile_prepaid', name: 'Mobile Recharge', icon: Smartphone, color: '#6C63FF', screen: 'MobileRecharge' },
    { id: 'dth', name: 'DTH', icon: Tv, color: '#E74C3C', screen: 'DTHRecharge' },
    { id: 'electricity', name: 'Electricity', icon: Zap, color: '#F1C40F' },
    { id: 'fastag', name: 'FASTag', icon: Truck, color: '#9B59B6', screen: 'FASTagRecharge' },
    { id: 'broadband', name: 'Broadband', icon: Wifi, color: '#3498DB', screen: 'BroadbandRecharge' },
    { id: 'water', name: 'Water', icon: Droplets, color: '#2980B9', screen: 'WaterBill' },
    { id: 'gas', name: 'Gas', icon: Flame, color: '#E67E22', screen: 'GasBill' },
];

export default function BillPaymentScreen({ navigation, route }: BillPaymentScreenProps) {
    // Safely access params
    const initialCategory = route.params?.category;
    const userId = route.params?.userId;

    const [activeCategory, setActiveCategory] = useState<any>(initialCategory || null);
    const [billerNumber, setBillerNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchingBill, setFetchingBill] = useState(false);
    const [success, setSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState('');

    // Electricity specific states
    const [step, setStep] = useState(1); // 0: Select State, 0.5: Select Board, 1: Input Consumer ID, 2: Show Bill Details
    const [states, setStates] = useState<any[]>([]);
    const [boards, setBoards] = useState<any[]>([]);
    const [selectedState, setSelectedState] = useState<any>(null);
    const [selectedBoard, setSelectedBoard] = useState<any>(null);
    const [isStateModalVisible, setIsStateModalVisible] = useState(false);
    const [isBoardModalVisible, setIsBoardModalVisible] = useState(false);
    const [billDetails, setBillDetails] = useState<any>(null);

    // Update active category if params change
    useEffect(() => {
        if (route.params?.category) {
            setActiveCategory(route.params.category);
        }
    }, [route.params?.category]);

    // Initial setup when category changes
    useEffect(() => {
        if (activeCategory) {
            setBillerNumber('');
            setAmount('');
            setSuccess(false);
            setBillDetails(null);

            if (activeCategory.id === 'electricity') {
                setStep(0); // Start with state selection for electricity
                fetchStates();
            } else {
                setStep(1); // Start with input for others
            }
        }
    }, [activeCategory]);

    const fetchStates = async () => {
        try {
            const response = await fetch(`${API_URL}/bills/electricity-states`);
            const data = await response.json();
            if (data.success) {
                setStates(data.states);
            }
        } catch (error) {
            console.error('Error fetching states:', error);
        }
    };

    const fetchBoards = async (stateId: string) => {
        try {
            const response = await fetch(`${API_URL}/bills/electricity-boards?state=${stateId}`);
            const data = await response.json();
            if (data.success) {
                setBoards(data.boards);
            }
        } catch (error) {
            console.error('Error fetching boards:', error);
        }
    };

    const getIcon = () => {
        if (!activeCategory) return <Zap size={40} color="#6C63FF" />;

        switch (activeCategory.id) {
            case 'mobile_prepaid': return <Smartphone size={40} color="#6C63FF" />;
            case 'dth': return <Tv size={40} color="#E74C3C" />;
            case 'electricity': return <Zap size={40} color="#F1C40F" />;
            case 'fastag': return <Truck size={40} color="#9B59B6" />;
            case 'water': return <Droplets size={40} color="#2980B9" />;
            case 'gas': return <Flame size={40} color="#E67E22" />;
            default: return <Wifi size={40} color="#3498DB" />;
        }
    };

    const getBgColor = () => {
        if (!activeCategory) return '#6C63FF20';

        switch (activeCategory.id) {
            case 'mobile_prepaid': return '#6C63FF20';
            case 'dth': return '#E74C3C20';
            case 'electricity': return '#F1C40F20';
            case 'fastag': return '#9B59B620';
            case 'water': return '#2980B920';
            case 'gas': return '#E67E2220';
            default: return '#3498DB20';
        }
    };

    const handleCategorySelect = (category: any) => {
        if (category.screen) {
            navigation.navigate(category.screen, { userId });
        } else {
            setActiveCategory(category);
        }
    };

    const handleFetchBill = async () => {
        if (!billerNumber) {
            Alert.alert('Missing Details', 'Please enter your consumer detail.');
            return;
        }

        setFetchingBill(true);
        try {
            const response = await fetch(`${API_URL}/bills/fetch-details?categoryId=${activeCategory.id}&billNumber=${billerNumber}`);
            const data = await response.json();

            if (data.success) {
                setBillDetails(data.billDetails);
                if (data.billDetails.amount) {
                    setAmount(data.billDetails.amount.toString());
                }
                setStep(2);
            } else {
                Alert.alert('Error', data.message || 'Could not fetch bill details.');
            }
        } catch (error) {
            console.error('Fetch bill error:', error);
            Alert.alert('Error', 'Network error. Please try again later.');
        } finally {
            setFetchingBill(false);
        }
    };

    const handlePayBill = async () => {
        if (!billerNumber || (!amount && !billDetails?.amount)) {
            Alert.alert('Missing Details', 'Please fill in all the required details.');
            return;
        }

        const finalAmount = parseFloat(amount || billDetails?.amount);
        if (isNaN(finalAmount) || finalAmount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount.');
            return;
        }

        // Navigate to Generic Payment Screen
        navigation.navigate('RechargePayment', {
            userId,
            amount: finalAmount,
            billNumber: billerNumber,
            category: activeCategory, // passing category object {id, name, ...}
            categoryId: activeCategory.id,
            billerName: selectedBoard ? selectedBoard.name : activeCategory.name,
            billDetails: billDetails,
            serviceProvider: selectedBoard ? selectedBoard.name : activeCategory.name
        });
    };

    const renderSelectionModal = (
        visible: boolean,
        title: string,
        data: any[],
        onSelect: (item: any) => void,
        onClose: () => void
    ) => (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>{title}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <X size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                    <FlatList
                        data={data}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.modalItem}
                                onPress={() => {
                                    onSelect(item);
                                    onClose();
                                }}
                            >
                                <Text style={styles.modalItemText}>{item.name}</Text>
                            </TouchableOpacity>
                        )}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                </View>
            </View>
        </Modal>
    );

    if (!activeCategory) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Bill Payments</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView contentContainerStyle={styles.selectionGrid}>
                    <Text style={styles.selectionTitle}>What would you like to pay?</Text>
                    <View style={styles.gridContainer}>
                        {BILL_CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat.id}
                                style={styles.categoryCard}
                                onPress={() => handleCategorySelect(cat)}
                            >
                                <View style={[styles.categoryIcon, { backgroundColor: cat.color + '20' }]}>
                                    <cat.icon size={28} color={cat.color} />
                                </View>
                                <Text style={styles.categoryName}>{cat.name}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </ScrollView>
            </View>
        );
    }

    if (success) {
        return (
            <View style={styles.successContainer}>
                <CheckCircle2 size={100} color="#4CAF50" />
                <Text style={styles.successTitle}>Bill Paid Successfully!</Text>
                <Text style={styles.successAmount}>â‚¹{amount}</Text>
                <Text style={styles.successTo}>{selectedBoard ? selectedBoard.name : activeCategory.name}</Text>
                <Text style={styles.billerNumber}>{billerNumber}</Text>
                <Text style={styles.txnId}>TXN ID: {transactionId}</Text>

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate('MainTabs')}
                >
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => {
                        if (step === 2) setStep(1);
                        else if (step === 1 && activeCategory.id === 'electricity') setStep(0);
                        else {
                            if (initialCategory) {
                                navigation.goBack();
                            } else {
                                setActiveCategory(null);
                            }
                        }
                    }}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{activeCategory.name}</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.iconContainer, { backgroundColor: getBgColor() }]}>
                    {getIcon()}
                </View>

                {/* Electricity Flow: State & Board Selection */}
                {activeCategory.id === 'electricity' && step === 0 && (
                    <View style={styles.formContainer}>
                        <Text style={styles.sectionHeading}>Select Your Details</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>State</Text>
                            <TouchableOpacity
                                style={styles.dropdown}
                                onPress={() => setIsStateModalVisible(true)}
                            >
                                <Text style={[styles.dropdownText, !selectedState && styles.placeholderText]}>
                                    {selectedState ? selectedState.name : 'Select State'}
                                </Text>
                                <ChevronDown size={20} color="#888" />
                            </TouchableOpacity>
                        </View>

                        {selectedState && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Electricity Board</Text>
                                <TouchableOpacity
                                    style={styles.dropdown}
                                    onPress={() => {
                                        if (boards.length === 0) fetchBoards(selectedState.id);
                                        setIsBoardModalVisible(true);
                                    }}
                                >
                                    <Text style={[styles.dropdownText, !selectedBoard && styles.placeholderText]}>
                                        {selectedBoard ? selectedBoard.name : 'Select Board'}
                                    </Text>
                                    <ChevronDown size={20} color="#888" />
                                </TouchableOpacity>
                            </View>
                        )}

                        <TouchableOpacity
                            style={[
                                styles.payButton,
                                (!selectedState || !selectedBoard) && styles.payButtonDisabled
                            ]}
                            onPress={() => setStep(1)}
                            disabled={!selectedState || !selectedBoard}
                        >
                            <Text style={styles.payButtonText}>Proceed</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Input Consumer ID Step */}
                {step === 1 && (
                    <View style={styles.formContainer}>
                        {activeCategory.id === 'electricity' && selectedBoard && (
                            <View style={styles.selectedSummary}>
                                <Text style={styles.summaryText}>{selectedState?.name} â€¢ {selectedBoard?.name}</Text>
                                <TouchableOpacity onPress={() => setStep(0)}>
                                    <Text style={styles.changeLink}>Change</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        <Text style={styles.label}>
                            {selectedBoard ? selectedBoard.paramName : (
                                activeCategory.id === 'mobile_prepaid' ? 'Mobile Number' : 'Consumer ID / Account No.'
                            )}
                        </Text>
                        <TextInput
                            style={styles.input}
                            value={billerNumber}
                            onChangeText={setBillerNumber}
                            placeholder={
                                selectedBoard ? `Enter ${selectedBoard.paramName}` : (
                                    activeCategory.id === 'mobile_prepaid' ? 'Enter 10-digit number' : 'Enter consumer number'
                                )
                            }
                            placeholderTextColor="#666"
                            keyboardType={activeCategory.id === 'mobile_prepaid' ? 'phone-pad' : 'default'}
                            maxLength={activeCategory.id === 'mobile_prepaid' ? 10 : 20}
                        />

                        {activeCategory.id !== 'electricity' && (
                            <>
                                <Text style={styles.label}>Amount</Text>
                                <View style={styles.amountInputContainer}>
                                    <Text style={styles.currencySymbol}>â‚¹</Text>
                                    <TextInput
                                        style={styles.amountInput}
                                        value={amount}
                                        onChangeText={setAmount}
                                        placeholder="0"
                                        placeholderTextColor="#666"
                                        keyboardType="numeric"
                                    />
                                </View>
                            </>
                        )}

                        {activeCategory.id === 'electricity' ? (
                            <TouchableOpacity
                                style={[styles.payButton, fetchingBill && styles.payButtonDisabled]}
                                onPress={handleFetchBill}
                                disabled={fetchingBill}
                            >
                                {fetchingBill ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.payButtonText}>Fetch Bill Details</Text>
                                )}
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={[styles.payButton, loading && styles.payButtonDisabled]}
                                onPress={handlePayBill}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.payButtonText}>Pay Bill</Text>
                                )}
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Bill Details Step */}
                {step === 2 && (
                    <View>
                        <View style={styles.billDetailsCard}>
                            <Text style={styles.detailLabel}>Consumer Name</Text>
                            <Text style={styles.detailValue}>{billDetails?.consumerName}</Text>

                            <Text style={styles.detailLabel}>Consumer ID</Text>
                            <Text style={styles.detailValue}>{billDetails?.consumerId}</Text>

                            {selectedBoard && (
                                <>
                                    <Text style={styles.detailLabel}>Board</Text>
                                    <Text style={styles.detailValue}>{selectedBoard.name}</Text>
                                </>
                            )}

                            <Text style={styles.detailLabel}>Bill Status</Text>
                            {billDetails?.isDue ? (
                                <View>
                                    <Text style={styles.dueStatus}>Due: â‚¹{billDetails.amount}</Text>
                                    <Text style={styles.dueDate}>Due Date: {billDetails.dueDate}</Text>
                                </View>
                            ) : (
                                <Text style={styles.noDueStatus}>No pending dues</Text>
                            )}
                        </View>

                        {(billDetails?.isDue || activeCategory.id !== 'electricity') && (
                            <TouchableOpacity
                                style={[styles.payButton, loading && styles.payButtonDisabled]}
                                onPress={handlePayBill}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={styles.payButtonText}>Pay Bill</Text>
                                )}
                            </TouchableOpacity>
                        )}

                        {!billDetails?.isDue && (
                            <TouchableOpacity
                                style={styles.homeButtonSecondary}
                                onPress={() => navigation.navigate('MainTabs')}
                            >
                                <Text style={styles.homeButtonText}>Back to Home</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                <View style={styles.footer}>
                    <View style={styles.securityNote}>
                        <ShieldCheck size={16} color="#4CAF50" />
                        <Text style={styles.securityText}>Secure Payment by SmartPay</Text>
                    </View>
                </View>
            </ScrollView>

            {/* Modals for Electricity Flow */}
            {renderSelectionModal(
                isStateModalVisible,
                "Select State",
                states,
                (state) => {
                    setSelectedState(state);
                    setSelectedBoard(null); // Reset board on state change
                    fetchBoards(state.id);
                },
                () => setIsStateModalVisible(false)
            )}

            {renderSelectionModal(
                isBoardModalVisible,
                "Select Electricity Board",
                boards,
                (board) => setSelectedBoard(board),
                () => setIsBoardModalVisible(false)
            )}
        </KeyboardAvoidingView>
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
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#1E1E1E',
    },
    backButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: 12,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        alignSelf: 'center',
        marginTop: 20,
    },
    sectionHeading: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 24,
    },
    formContainer: {
        marginBottom: 40,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        color: '#888',
        marginBottom: 10,
        marginLeft: 4,
    },
    dropdown: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#333',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    dropdownText: {
        fontSize: 16,
        color: '#fff',
        flex: 1,
    },
    placeholderText: {
        color: '#666',
    },
    input: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        color: '#fff',
        fontSize: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    amountInputContainer: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
    },
    currencySymbol: {
        fontSize: 24,
        color: '#fff',
        fontWeight: 'bold',
        marginRight: 8,
    },
    amountInput: {
        flex: 1,
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        padding: 0,
    },
    payButton: {
        backgroundColor: '#6C63FF',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        marginTop: 20,
    },
    payButtonDisabled: {
        backgroundColor: '#333',
        shadowOpacity: 0,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    selectedSummary: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    summaryText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
    },
    changeLink: {
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    billDetailsCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        padding: 24,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: '#333',
    },
    detailLabel: {
        fontSize: 12,
        color: '#888',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 4,
    },
    detailValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 20,
    },
    dueStatus: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#FF6B6B',
        marginBottom: 4,
    },
    dueDate: {
        fontSize: 14,
        color: '#888',
    },
    noDueStatus: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    footer: {
        marginTop: 40,
        marginBottom: 20,
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    securityText: {
        color: '#666',
        fontSize: 12,
        marginLeft: 8,
    },
    successContainer: {
        flex: 1,
        backgroundColor: '#121212',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 24,
        marginBottom: 8,
    },
    successAmount: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    successTo: {
        fontSize: 18,
        color: '#888',
        marginBottom: 4,
        textAlign: 'center',
        marginTop: 20, // Added safety margin
    },
    billerNumber: {
        fontSize: 16,
        color: '#666',
        marginBottom: 32,
    },
    txnId: {
        fontSize: 12,
        color: '#444',
        marginBottom: 48,
    },
    homeButton: {
        backgroundColor: '#2A2A2A',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 30,
    },
    homeButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    homeButtonSecondary: {
        backgroundColor: '#1E1E1E',
        paddingHorizontal: 32,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
        marginTop: 10,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.8)',
    },
    modalContent: {
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 20,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    modalItem: {
        paddingVertical: 16,
    },
    modalItemText: {
        fontSize: 16,
        color: '#fff',
    },
    separator: {
        height: 1,
        backgroundColor: '#333',
    },
    selectionGrid: {
        padding: 20,
    },
    selectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 24,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 16,
    },
    categoryCard: {
        width: '47%',
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#333',
        marginBottom: 16,
    },
    categoryIcon: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
        textAlign: 'center',
    }
});
