import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    Modal,
    FlatList,
} from 'react-native';
import {
    ArrowLeft,
    Tv,
    CheckCircle2,
    ChevronRight,
    Search,
    ShieldCheck,
    Zap,
    Calendar,
    Package,
} from 'lucide-react-native';
import { API_URL } from '../config';

interface DTHRechargeScreenProps {
    navigation: any;
    route: any;
}

interface DTHOperator {
    id: string;
    name: string;
    logo: string;
}

interface DTHPlan {
    id: string;
    amount: number;
    validity: string;
    channels: string;
    category: string;
    description: string;
    popular?: boolean;
}

export default function DTHRechargeScreen({ navigation, route }: DTHRechargeScreenProps) {
    const { userId } = route.params;

    // State management
    const [step, setStep] = useState(1); // 1: Number, 2: Operator, 3: Plans, 4: Confirm
    const [subscriberId, setSubscriberId] = useState('');
    const [selectedOperator, setSelectedOperator] = useState<DTHOperator | null>(null);
    const [selectedPlan, setSelectedPlan] = useState<DTHPlan | null>(null);
    const [operators, setOperators] = useState<DTHOperator[]>([]);
    const [plans, setPlans] = useState<DTHPlan[]>([]);
    const [filteredPlans, setFilteredPlans] = useState<DTHPlan[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [showOperatorModal, setShowOperatorModal] = useState(false);
    const [tpinModalVisible, setTpinModalVisible] = useState(false);
    const [tpin, setTpin] = useState('');

    const categories = ['All', 'Popular', 'Regional', 'Validity', 'Family', 'HD', 'Sports', 'Movies'];

    useEffect(() => {
        fetchOperators();
    }, []);

    useEffect(() => {
        if (selectedOperator) {
            fetchPlans();
        }
    }, [selectedOperator]);

    useEffect(() => {
        filterPlans();
    }, [selectedCategory, plans]);

    const fetchOperators = async () => {
        try {
            const response = await fetch(`${API_URL}/bills/dth-operators`);
            const data = await response.json();
            if (data.success) {
                setOperators(data.operators);
            }
        } catch (error) {
            console.error('Error fetching operators:', error);
        }
    };

    const fetchPlans = async () => {
        if (!selectedOperator) return;

        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/bills/dth-plans/${selectedOperator.id}`);
            const data = await response.json();
            if (data.success) {
                setPlans(data.plans);
                setFilteredPlans(data.plans);
            }
        } catch (error) {
            console.error('Error fetching plans:', error);
            Alert.alert('Error', 'Failed to load plans');
        } finally {
            setLoading(false);
        }
    };

    const filterPlans = () => {
        if (selectedCategory === 'All') {
            setFilteredPlans(plans);
        } else if (selectedCategory === 'Popular') {
            setFilteredPlans(plans.filter(plan => plan.popular));
        } else {
            setFilteredPlans(plans.filter(plan => plan.category === selectedCategory));
        }
    };

    const handleContinueFromNumber = () => {
        if (subscriberId.length < 8) {
            Alert.alert('Invalid ID', 'Please enter a valid subscriber ID');
            return;
        }
        setShowOperatorModal(true);
    };

    const handleOperatorSelect = (operator: DTHOperator) => {
        setSelectedOperator(operator);
        setShowOperatorModal(false);
        setStep(3);
    };

    const handlePlanSelect = (plan: DTHPlan) => {
        setSelectedPlan(plan);
        setStep(4);
    };

    const handleRecharge = () => {
        setTpinModalVisible(true);
    };

    const processRecharge = () => {
        if (tpin.length !== 4) {
            Alert.alert('Invalid TPIN', 'Please enter 4-digit TPIN');
            return;
        }

        setLoading(true);
        setTpinModalVisible(false);

        // Verify TPIN first (mock verification for now or real if backend supports)
        // For better UX, we can verify TPIN in the next screen or pass it along.
        // Or keep verification here if strict.

        // Simulating TPIN verification for now to keep flow smooth, or we can make a call.
        // In real app, verify TPIN here.

        // Navigate to Payment Screen
        setLoading(false);
        setTpin('');

        navigation.navigate('RechargePayment', {
            userId,
            amount: selectedPlan?.amount,
            subscriberId,
            operator: selectedOperator, // passing entire operator object
            operatorId: selectedOperator?.id,
            planId: selectedPlan?.id,
            planDetails: selectedPlan,
            category: 'DTH'
        });
    };

    // Success Screen
    if (success) {
        return (
            <View style={styles.successContainer}>
                <CheckCircle2 size={100} color="#4CAF50" />
                <Text style={styles.successTitle}>DTH Recharged Successfully!</Text>
                <Text style={styles.successAmount}>â‚¹{selectedPlan?.amount}</Text>
                <Text style={styles.successOperator}>{selectedOperator?.name}</Text>
                <Text style={styles.subscriberId}>{subscriberId}</Text>
                <Text style={styles.txnId}>TXN ID: {transactionId}</Text>

                <View style={styles.planSummary}>
                    <Text style={styles.planSummaryTitle}>Plan Details</Text>
                    <Text style={styles.planSummaryText}>Validity: {selectedPlan?.validity}</Text>
                    <Text style={styles.planSummaryText}>Channels: {selectedPlan?.channels}</Text>
                </View>

                <TouchableOpacity
                    style={styles.homeButton}
                    onPress={() => navigation.navigate('MainTabs')}
                >
                    <Text style={styles.homeButtonText}>Back to Home</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // Step 1: Enter Subscriber ID
    if (step === 1) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>DTH Recharge</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.iconContainer}>
                        <Tv size={60} color="#E74C3C" />
                    </View>

                    <Text style={styles.stepTitle}>Enter Subscriber ID</Text>
                    <Text style={styles.stepSubtitle}>Enter your DTH subscriber ID or customer ID</Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            value={subscriberId}
                            onChangeText={setSubscriberId}
                            placeholder="Enter subscriber ID"
                            placeholderTextColor="#666"
                            keyboardType="default"
                            maxLength={20}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.continueButton, !subscriberId && styles.continueButtonDisabled]}
                        onPress={handleContinueFromNumber}
                        disabled={!subscriberId}
                    >
                        <Text style={styles.continueButtonText}>Continue</Text>
                        <ChevronRight size={20} color="#fff" />
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }

    // Step 3: Select Plan
    if (step === 3) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(1)} style={styles.backButton}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Select Plan</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.operatorBanner}>
                    <Tv size={24} color="#E74C3C" />
                    <View style={styles.operatorInfo}>
                        <Text style={styles.operatorName}>{selectedOperator?.name}</Text>
                        <Text style={styles.operatorId}>{subscriberId}</Text>
                    </View>
                    <TouchableOpacity onPress={() => setShowOperatorModal(true)}>
                        <Text style={styles.changeText}>Change</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
                    {categories.map((category) => (
                        <TouchableOpacity
                            key={category}
                            style={[
                                styles.categoryChip,
                                selectedCategory === category && styles.categoryChipActive,
                            ]}
                            onPress={() => setSelectedCategory(category)}
                        >
                            <Text
                                style={[
                                    styles.categoryChipText,
                                    selectedCategory === category && styles.categoryChipTextActive,
                                ]}
                            >
                                {category}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#E74C3C" />
                        <Text style={styles.loadingText}>Loading plans...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={filteredPlans}
                        keyExtractor={(item) => item.id}
                        numColumns={2}
                        contentContainerStyle={styles.plansGrid}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={styles.planCard}
                                onPress={() => handlePlanSelect(item)}
                            >
                                {item.popular && (
                                    <View style={styles.popularBadge}>
                                        <Text style={styles.popularText}>POPULAR</Text>
                                    </View>
                                )}
                                <Text style={styles.planAmount}>â‚¹{item.amount}</Text>
                                <Text style={styles.planValidity}>{item.validity}</Text>
                                <Text style={styles.planChannels}>{item.channels}</Text>
                                <Text style={styles.planCategory}>{item.category}</Text>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            <View style={{ alignItems: 'center', marginTop: 50 }}>
                                <Text style={{ color: '#888' }}>No plans found in this category.</Text>
                            </View>
                        }
                    />
                )}
            </View>
        );
    }

    // Step 4: Confirm Recharge
    if (step === 4) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(3)} style={styles.backButton}>
                        <ArrowLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Confirm Recharge</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.confirmCard}>
                        <View style={styles.confirmHeader}>
                            <Tv size={40} color="#E74C3C" />
                            <Text style={styles.confirmOperator}>{selectedOperator?.name}</Text>
                        </View>

                        <View style={styles.confirmDivider} />

                        <View style={styles.confirmRow}>
                            <Text style={styles.confirmLabel}>Subscriber ID</Text>
                            <Text style={styles.confirmValue}>{subscriberId}</Text>
                        </View>

                        <View style={styles.confirmRow}>
                            <Text style={styles.confirmLabel}>Plan Amount</Text>
                            <Text style={styles.confirmValueAmount}>â‚¹{selectedPlan?.amount}</Text>
                        </View>

                        <View style={styles.confirmRow}>
                            <Text style={styles.confirmLabel}>Validity</Text>
                            <Text style={styles.confirmValue}>{selectedPlan?.validity}</Text>
                        </View>

                        <View style={styles.confirmRow}>
                            <Text style={styles.confirmLabel}>Channels</Text>
                            <Text style={styles.confirmValue}>{selectedPlan?.channels}</Text>
                        </View>

                        <View style={styles.confirmRow}>
                            <Text style={styles.confirmLabel}>Category</Text>
                            <Text style={styles.confirmValue}>{selectedPlan?.category}</Text>
                        </View>

                        {selectedPlan?.description && (
                            <View style={styles.descriptionBox}>
                                <Text style={styles.descriptionText}>{selectedPlan.description}</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.securityNote}>
                        <ShieldCheck size={16} color="#4CAF50" />
                        <Text style={styles.securityText}>Secure Payment by SmartPay</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.rechargeButton, loading && styles.rechargeButtonDisabled]}
                        onPress={handleRecharge}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.rechargeButtonText}>Recharge Now</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>

                {/* TPIN Modal */}
                <Modal
                    visible={tpinModalVisible}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setTpinModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>Enter TPIN</Text>
                            <Text style={styles.modalSubtitle}>Enter your 4-digit transaction PIN</Text>

                            <TextInput
                                style={styles.tpinInput}
                                value={tpin}
                                onChangeText={setTpin}
                                placeholder="â€¢â€¢â€¢â€¢"
                                placeholderTextColor="#666"
                                keyboardType="numeric"
                                maxLength={4}
                                secureTextEntry
                            />

                            <View style={styles.modalButtons}>
                                <TouchableOpacity
                                    style={styles.modalButtonCancel}
                                    onPress={() => {
                                        setTpinModalVisible(false);
                                        setTpin('');
                                    }}
                                >
                                    <Text style={styles.modalButtonCancelText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.modalButtonConfirm}
                                    onPress={processRecharge}
                                >
                                    <Text style={styles.modalButtonConfirmText}>Confirm</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>
        );
    }

    // Operator Selection Modal
    return (
        <Modal
            visible={showOperatorModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowOperatorModal(false)}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.operatorModalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalHeaderTitle}>Select DTH Operator</Text>
                        <TouchableOpacity onPress={() => setShowOperatorModal(false)}>
                            <Text style={styles.modalClose}>âœ•</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView>
                        {operators.map((operator) => (
                            <TouchableOpacity
                                key={operator.id}
                                style={styles.operatorItem}
                                onPress={() => handleOperatorSelect(operator)}
                            >
                                <View style={styles.operatorIconContainer}>
                                    <Tv size={24} color="#E74C3C" />
                                </View>
                                <Text style={styles.operatorItemName}>{operator.name}</Text>
                                <ChevronRight size={20} color="#666" />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        </Modal>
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
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#E74C3C20',
        alignItems: 'center',
        justifyContent: 'center',
        alignSelf: 'center',
        marginVertical: 32,
    },
    stepTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    stepSubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 32,
    },
    inputContainer: {
        marginBottom: 32,
    },
    input: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 18,
        color: '#fff',
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    continueButton: {
        backgroundColor: '#E74C3C',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 18,
        borderRadius: 16,
        gap: 8,
    },
    continueButtonDisabled: {
        backgroundColor: '#333',
    },
    continueButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    operatorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 16,
        gap: 12,
    },
    operatorInfo: {
        flex: 1,
    },
    operatorName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    operatorId: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    changeText: {
        color: '#E74C3C',
        fontSize: 14,
        fontWeight: '600',
    },
    categoriesScroll: {
        marginVertical: 20,
        paddingHorizontal: 20,
    },
    categoryChip: {
        backgroundColor: '#1E1E1E',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    categoryChipActive: {
        backgroundColor: '#E74C3C',
        borderColor: '#E74C3C',
    },
    categoryChipText: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryChipTextActive: {
        color: '#fff',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    loadingText: {
        color: '#888',
        marginTop: 16,
        fontSize: 14,
    },
    plansGrid: {
        padding: 20,
        paddingTop: 0,
    },
    planCard: {
        flex: 1,
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 16,
        margin: 6,
        borderWidth: 1,
        borderColor: '#333',
        position: 'relative',
    },
    popularBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#FFD700',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    popularText: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#000',
    },
    planAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    planValidity: {
        fontSize: 14,
        color: '#4CAF50',
        marginBottom: 8,
    },
    planChannels: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    planCategory: {
        fontSize: 10,
        color: '#666',
        textTransform: 'uppercase',
    },
    confirmCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        padding: 24,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    confirmHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    confirmOperator: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 12,
    },
    confirmDivider: {
        height: 1,
        backgroundColor: '#333',
        marginVertical: 20,
    },
    confirmRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    confirmLabel: {
        fontSize: 14,
        color: '#888',
    },
    confirmValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    confirmValueAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#E74C3C',
    },
    descriptionBox: {
        backgroundColor: '#2A2A2A',
        padding: 12,
        borderRadius: 12,
        marginTop: 12,
    },
    descriptionText: {
        fontSize: 12,
        color: '#AAA',
        lineHeight: 18,
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    securityText: {
        color: '#666',
        fontSize: 12,
        marginLeft: 8,
    },
    rechargeButton: {
        backgroundColor: '#E74C3C',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    rechargeButtonDisabled: {
        backgroundColor: '#333',
    },
    rechargeButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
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
    successOperator: {
        fontSize: 18,
        color: '#888',
        marginBottom: 4,
    },
    subscriberId: {
        fontSize: 16,
        color: '#666',
        marginBottom: 32,
    },
    txnId: {
        fontSize: 12,
        color: '#444',
        marginBottom: 24,
    },
    planSummary: {
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        marginBottom: 32,
        width: '100%',
    },
    planSummaryTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
    },
    planSummaryText: {
        fontSize: 14,
        color: '#888',
        marginBottom: 6,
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
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 24,
    },
    tpinInput: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 18,
        color: '#fff',
        fontSize: 24,
        textAlign: 'center',
        letterSpacing: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#333',
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    modalButtonCancel: {
        flex: 1,
        backgroundColor: '#2A2A2A',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalButtonCancelText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    modalButtonConfirm: {
        flex: 1,
        backgroundColor: '#E74C3C',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalButtonConfirmText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    operatorModalContent: {
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    modalHeaderTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    modalClose: {
        fontSize: 24,
        color: '#888',
    },
    operatorItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    operatorIconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#E74C3C20',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    operatorItemName: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
