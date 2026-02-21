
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
    FlatList
} from 'react-native';
import {
    ArrowLeft,
    Wifi,
    CheckCircle2,
    ChevronRight,
    Search,
    ShieldCheck,
    Globe,
    Zap
} from 'lucide-react-native';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

interface BroadbandRechargeScreenProps {
    navigation: any;
    route: any;
}

interface Operator {
    id: string;
    name: string;
    logo?: string;
}

interface Plan {
    id: string;
    amount: number;
    speed: string;
    data: string;
    validity: string;
    description: string;
    popular?: boolean;
}

const CATEGORIES = ['Popular', 'High Speed', 'Unlimited', 'Annual', 'OTT Bundle'];

export default function BroadbandRechargeScreen({ navigation, route }: BroadbandRechargeScreenProps) {
    const { colors, isDark } = useTheme();
    const { userId } = route.params;

    // State
    const [step, setStep] = useState(1); // 1: Operator, 2: Account, 3: Plans, 4: Confirm
    const [operators, setOperators] = useState<Operator[]>([]);
    const [filteredOperators, setFilteredOperators] = useState<Operator[]>([]);
    const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
    const [accountNumber, setAccountNumber] = useState('');
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [selectedCategory, setSelectedCategory] = useState('Popular');
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [fetchingPlans, setFetchingPlans] = useState(false);
    const [tpinModalVisible, setTpinModalVisible] = useState(false);
    const [tpin, setTpin] = useState('');

    useEffect(() => {
        fetchOperators();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            setFilteredOperators(
                operators.filter(op =>
                    op.name.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        } else {
            setFilteredOperators(operators);
        }
    }, [searchQuery, operators]);

    const fetchOperators = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/bills/broadband-operators`);
            const data = await response.json();
            if (data.success) {
                setOperators(data.operators);
                setFilteredOperators(data.operators);
            }
        } catch (error) {
            console.error('Error fetching broadband operators:', error);
            // Fallback
            const fallbackOps = [
                { id: 'jio-fiber', name: 'JioFiber' },
                { id: 'airtel-xstream', name: 'Airtel Xstream Fiber' },
                { id: 'act', name: 'ACT Fibernet' },
                { id: 'bsnl', name: 'BSNL Bharat Fiber' },
                { id: 'tataplay', name: 'Tata Play Fiber' },
            ];
            setOperators(fallbackOps);
            setFilteredOperators(fallbackOps);
        } finally {
            setLoading(false);
        }
    };

    const fetchPlans = async (operatorId: string) => {
        setFetchingPlans(true);
        try {
            const response = await fetch(`${API_URL}/bills/broadband-plans/${operatorId}`);
            const data = await response.json();
            if (data.success) {
                setPlans(data.plans);
            }
        } catch (error) {
            console.error('Error fetching plans:', error);
        } finally {
            setFetchingPlans(false);
        }
    };

    const handleOperatorSelect = (operator: Operator) => {
        setSelectedOperator(operator);
        setStep(2);
    };

    const handleProceedToPlans = () => {
        if (!accountNumber) {
            Alert.alert('Required', 'Please enter your account number / User ID');
            return;
        }
        if (selectedOperator) {
            fetchPlans(selectedOperator.id);
        }
        setStep(3);
    };

    const handlePlanSelect = (plan: Plan) => {
        setSelectedPlan(plan);
        setStep(4);
    };

    const handlePayment = () => {
        setTpinModalVisible(true);
    };

    const processRecharge = () => {
        if (tpin.length !== 4) {
            Alert.alert('Invalid TPIN', 'Please enter 4-digit TPIN');
            return;
        }
        setTpinModalVisible(false);
        setTpin('');

        // Navigate to RechargePaymentScreen
        navigation.navigate('RechargePayment', {
            userId,
            amount: selectedPlan?.amount,
            subscriberId: accountNumber,
            operator: selectedOperator,
            operatorId: selectedOperator?.id,
            planId: selectedPlan?.id,
            planDetails: selectedPlan,
            category: 'Broadband'
        });
    };

    // --- Render Steps ---

    // Step 1: Select Operator
    if (step === 1) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Broadband</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.searchContainer}>
                    <Search size={20} color={colors.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text, backgroundColor: colors.card }]}
                        placeholder="Search provider"
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.listContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Select Service Provider</Text>
                    {loading ? (
                        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                    ) : (
                        <FlatList
                            data={filteredOperators}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.operatorItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    onPress={() => handleOperatorSelect(item)}
                                >
                                    <View style={styles.operatorIconContainer}>
                                        <Globe size={24} color={colors.primary} />
                                    </View>
                                    <Text style={[styles.operatorName, { color: colors.text }]}>{item.name}</Text>
                                    <ChevronRight size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        );
    }

    // Step 2: Enter Account Number
    if (step === 2) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(1)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Enter Details</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={[styles.selectedBanner, { backgroundColor: colors.card }]}>
                        <Globe size={32} color={colors.primary} />
                        <Text style={[styles.selectedName, { color: colors.text }]}>{selectedOperator?.name}</Text>
                        <TouchableOpacity onPress={() => setStep(1)}>
                            <Text style={styles.changeLink}>Change</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.label, { color: colors.textSecondary }]}>Account Number / User ID / Landline No.</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={accountNumber}
                        onChangeText={setAccountNumber}
                        placeholder="e.g. 08012345678"
                        placeholderTextColor={colors.textSecondary}
                        keyboardType="numeric"
                    />

                    <TouchableOpacity
                        style={[styles.continueButton, { backgroundColor: colors.primary }, !accountNumber && styles.disabledButton]}
                        onPress={handleProceedToPlans}
                        disabled={!accountNumber}
                    >
                        <Text style={styles.buttonText}>Continue</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }

    // Step 3: Select Plan
    if (step === 3) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(2)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text, textAlign: 'center' }]}>Select Plan</Text>
                        <Text style={[styles.subHeader, { color: colors.textSecondary }]}>{selectedOperator?.name}</Text>
                    </View>
                    <View style={{ width: 40 }} />
                </View>

                {/* Categories */}
                <View style={styles.categoryContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 15 }}>
                        {CATEGORIES.map((cat) => (
                            <TouchableOpacity
                                key={cat}
                                style={[
                                    styles.categoryChip,
                                    selectedCategory === cat && { backgroundColor: colors.primary }
                                ]}
                                onPress={() => setSelectedCategory(cat)}
                            >
                                <Text style={[
                                    styles.categoryText,
                                    selectedCategory === cat ? { color: '#fff' } : { color: colors.text }
                                ]}>
                                    {cat}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {fetchingPlans ? (
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                ) : (
                    <FlatList
                        data={plans.filter(p => !selectedCategory || p.description.includes(selectedCategory) || (selectedCategory === 'Popular' && p.popular))}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.plansList}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.planCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => handlePlanSelect(item)}
                            >
                                <View style={styles.planHeader}>
                                    <Text style={[styles.planPrice, { color: colors.text }]}>â‚¹{item.amount}</Text>
                                    <View style={[styles.validityBadge, { backgroundColor: colors.primary + '20' }]}>
                                        <Text style={[styles.validityText, { color: colors.primary }]}>{item.validity}</Text>
                                    </View>
                                </View>

                                <View style={styles.planDetails}>
                                    <View style={styles.planDetailItem}>
                                        <Zap size={16} color={colors.textSecondary} />
                                        <Text style={[styles.planDetailText, { color: colors.textSecondary }]}>{item.speed}</Text>
                                    </View>
                                    <View style={styles.planDetailItem}>
                                        <Wifi size={16} color={colors.textSecondary} />
                                        <Text style={[styles.planDetailText, { color: colors.textSecondary }]}>{item.data}</Text>
                                    </View>
                                </View>

                                <Text style={[styles.planDesc, { color: colors.textSecondary }]}>{item.description}</Text>
                                <Text style={styles.selectPlanText}>Select Plan</Text>
                            </TouchableOpacity>
                        )}
                        ListEmptyComponent={
                            <View style={{ alignItems: 'center', marginTop: 50 }}>
                                <Text style={{ color: colors.textSecondary }}>No plans found in this category.</Text>
                            </View>
                        }
                    />
                )}
            </View>
        );
    }

    // Step 4: Confirm
    if (step === 4) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(3)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Confirm Recharge</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
                    <View style={styles.confirmHeader}>
                        <Text style={[styles.confirmTitle, { color: colors.textSecondary }]}>Recharge For</Text>
                        <Text style={[styles.confirmValue, { color: colors.text }]}>{selectedOperator?.name}</Text>
                        <Text style={[styles.confirmSubValue, { color: colors.textSecondary }]}>{accountNumber}</Text>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.planSummary}>
                        <Text style={[styles.planSummaryTitle, { color: colors.primary }]}>PLAN DETAILS</Text>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Amount</Text>
                            <Text style={[styles.summaryValue, { color: colors.text }]}>â‚¹{selectedPlan?.amount}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Speed</Text>
                            <Text style={[styles.summaryValue, { color: colors.text }]}>{selectedPlan?.speed}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Validity</Text>
                            <Text style={[styles.summaryValue, { color: colors.text }]}>{selectedPlan?.validity}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Data</Text>
                            <Text style={[styles.summaryValue, { color: colors.text }]}>{selectedPlan?.data}</Text>
                        </View>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.continueButton, { backgroundColor: colors.primary, marginHorizontal: 20 }]}
                    onPress={handlePayment}
                >
                    <Text style={styles.buttonText}>Proceed to Pay â‚¹{selectedPlan?.amount}</Text>
                </TouchableOpacity>

                {/* TPIN Modal */}
                <Modal
                    visible={tpinModalVisible}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setTpinModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Enter TPIN</Text>
                            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>Enter 4-digit PIN to confirm</Text>

                            <TextInput
                                style={[styles.tpinInput, { color: colors.text, borderColor: colors.border, backgroundColor: isDark ? '#2A2A2A' : '#F5F5F5' }]}
                                value={tpin}
                                onChangeText={setTpin}
                                placeholder="â€¢â€¢â€¢â€¢"
                                placeholderTextColor={colors.textSecondary}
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
                                    style={[styles.modalButtonConfirm, { backgroundColor: colors.primary }]}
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

    return null;
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 50,
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    subHeader: {
        fontSize: 12,
        textAlign: 'center',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 20,
        marginBottom: 20,
        position: 'relative',
    },
    searchIcon: {
        position: 'absolute',
        left: 15,
        zIndex: 1,
    },
    searchInput: {
        flex: 1,
        height: 50,
        borderRadius: 12,
        paddingLeft: 45,
        paddingRight: 15,
        fontSize: 16,
    },
    listContainer: {
        flex: 1,
        paddingHorizontal: 20,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    operatorItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    operatorIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    operatorName: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
    },
    scrollContent: {
        padding: 20,
    },
    selectedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        marginBottom: 30,
        justifyContent: 'space-between',
    },
    selectedName: {
        flex: 1,
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 15,
    },
    changeLink: {
        color: '#6C63FF',
        fontWeight: 'bold',
    },
    label: {
        fontSize: 14,
        marginBottom: 10,
        fontWeight: '500',
    },
    input: {
        height: 56,
        borderRadius: 12,
        paddingHorizontal: 20,
        fontSize: 18,
        borderWidth: 1,
        fontWeight: '600',
        marginBottom: 30,
    },
    continueButton: {
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
    },
    disabledButton: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    categoryContainer: {
        marginBottom: 15,
    },
    categoryChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#E0E0E0', // Default light bg
        marginRight: 10,
    },
    categoryText: {
        fontWeight: '600',
        fontSize: 14,
    },
    plansList: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    planCard: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 15,
        borderWidth: 1,
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    planPrice: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    validityBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    validityText: {
        fontSize: 12,
        fontWeight: '600',
    },
    planDetails: {
        flexDirection: 'row',
        marginBottom: 10,
        gap: 15,
    },
    planDetailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    planDetailText: {
        fontSize: 14,
    },
    planDesc: {
        fontSize: 13,
        marginBottom: 15,
    },
    selectPlanText: {
        color: '#2962FF',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    confirmCard: {
        margin: 20,
        borderRadius: 20,
        padding: 24,
    },
    confirmHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    confirmTitle: {
        fontSize: 12,
        marginBottom: 4,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    confirmValue: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    confirmSubValue: {
        fontSize: 14,
    },
    divider: {
        height: 1,
        marginBottom: 20,
    },
    planSummary: {
        backgroundColor: '#F5F5F5',
        borderRadius: 16,
        padding: 16,
        marginTop: 10,
    },
    planSummaryTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 12,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    summaryLabel: {
        fontSize: 14,
    },
    summaryValue: {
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
        padding: 20,
        paddingBottom: 40,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        marginBottom: 20,
    },
    tpinInput: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 16,
        fontSize: 24,
        textAlign: 'center',
        letterSpacing: 10,
        marginBottom: 30,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 15,
    },
    modalButtonCancel: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        backgroundColor: '#E0E0E0',
        alignItems: 'center',
    },
    modalButtonCancelText: {
        color: '#333',
        fontWeight: '600',
        fontSize: 16,
    },
    modalButtonConfirm: {
        flex: 1,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalButtonConfirmText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
});
