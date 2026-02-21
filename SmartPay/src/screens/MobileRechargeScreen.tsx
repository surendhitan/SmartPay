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
    FlatList,
} from 'react-native';
import { ArrowLeft, Smartphone, CheckCircle2, ShieldCheck, Zap, TrendingUp, Wifi } from 'lucide-react-native';
import { API_URL } from '../config';

interface MobileRechargeScreenProps {
    navigation: any;
    route: any;
}

interface Operator {
    id: string;
    name: string;
    logo: string;
}

interface RechargePlan {
    id: string;
    amount: number;
    validity: string;
    data: string;
    description: string;
    category: string;
    popular?: boolean;
}

export default function MobileRechargeScreen({ navigation, route }: MobileRechargeScreenProps) {
    const { userId } = route.params;
    const [mobileNumber, setMobileNumber] = useState('');
    const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
    const [operators, setOperators] = useState<Operator[]>([]);
    const [plans, setPlans] = useState<RechargePlan[]>([]);
    const [filteredPlans, setFilteredPlans] = useState<RechargePlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<RechargePlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [fetchingPlans, setFetchingPlans] = useState(false);
    const [success, setSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [step, setStep] = useState(1); // 1: Mobile & Operator, 2: Browse Plans, 3: Confirm
    const [selectedCategory, setSelectedCategory] = useState('Popular');

    const categories = ['Popular', 'Data', 'Unlimited', 'Validity', 'Roaming', 'Top-up'];

    useEffect(() => {
        fetchOperators();
    }, []);

    useEffect(() => {
        if (selectedOperator) {
            fetchPlans();
        }
    }, [selectedOperator]);

    useEffect(() => {
        if (plans.length > 0) {
            filterPlansByCategory(selectedCategory);
        }
    }, [selectedCategory, plans]);

    const fetchOperators = async () => {
        try {
            const response = await fetch(`${API_URL}/bills/mobile-operators`);
            const data = await response.json();
            if (data.success) {
                setOperators(data.operators);
            }
        } catch (error) {
            console.error('Fetch operators error:', error);
        }
    };

    const fetchPlans = async () => {
        if (!selectedOperator) return;

        setFetchingPlans(true);
        try {
            const response = await fetch(`${API_URL}/bills/recharge-plans?operatorId=${selectedOperator.id}`);
            const data = await response.json();
            if (data.success) {
                setPlans(data.plans);
                filterPlansByCategory('Popular');
            }
        } catch (error) {
            console.error('Fetch plans error:', error);
            Alert.alert('Error', 'Could not fetch recharge plans');
        } finally {
            setFetchingPlans(false);
        }
    };

    const filterPlansByCategory = (category: string) => {
        if (category === 'Popular') {
            setFilteredPlans(plans.filter(p => p.popular));
        } else {
            setFilteredPlans(plans.filter(p => p.category === category));
        }
    };

    const detectOperator = () => {
        // Simple operator detection based on number series (mock)
        if (mobileNumber.length === 10) {
            const prefix = mobileNumber.substring(0, 4);
            // Mock detection logic
            const detectedOp = operators.find(op => {
                if (prefix.startsWith('98') || prefix.startsWith('99')) return op.id === 'airtel';
                if (prefix.startsWith('70') || prefix.startsWith('80')) return op.id === 'jio';
                if (prefix.startsWith('93') || prefix.startsWith('94')) return op.id === 'vi';
                return false;
            });
            if (detectedOp) {
                setSelectedOperator(detectedOp);
                Alert.alert('Operator Detected', `${detectedOp.name} detected for this number`);
            }
        }
    };

    const handleContinue = () => {
        if (!mobileNumber || mobileNumber.length !== 10) {
            Alert.alert('Invalid Number', 'Please enter a valid 10-digit mobile number');
            return;
        }
        if (!selectedOperator) {
            Alert.alert('Select Operator', 'Please select your mobile operator');
            return;
        }
        setStep(2);
    };

    const handleSelectPlan = (plan: RechargePlan) => {
        setSelectedPlan(plan);
        setStep(3);
    };

    const handleRecharge = () => {
        if (!selectedPlan) return;

        navigation.navigate('RechargePayment', {
            userId,
            amount: selectedPlan.amount,
            operator: selectedOperator,
            mobileNumber,
            planId: selectedPlan.id,
            planDescription: selectedPlan.description,
            validity: selectedPlan.validity,
            data: selectedPlan.data
        });
    };



    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Mobile Recharge</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Step Indicator */}
                <View style={styles.stepIndicator}>
                    <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
                    <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
                    <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
                    <View style={[styles.stepLine, step >= 3 && styles.stepLineActive]} />
                    <View style={[styles.stepDot, step >= 3 && styles.stepDotActive]} />
                </View>

                {step === 1 && (
                    <View style={styles.formContainer}>
                        <View style={styles.iconContainer}>
                            <Smartphone size={40} color="#6C63FF" />
                        </View>

                        <Text style={styles.label}>Mobile Number</Text>
                        <TextInput
                            style={styles.input}
                            value={mobileNumber}
                            onChangeText={(text) => {
                                setMobileNumber(text);
                                if (text.length === 10) {
                                    detectOperator();
                                }
                            }}
                            placeholder="Enter 10-digit mobile number"
                            placeholderTextColor="#666"
                            keyboardType="phone-pad"
                            maxLength={10}
                        />

                        <Text style={styles.label}>Select Operator</Text>
                        <View style={styles.operatorGrid}>
                            {operators.map((operator) => (
                                <TouchableOpacity
                                    key={operator.id}
                                    style={[
                                        styles.operatorCard,
                                        selectedOperator?.id === operator.id && styles.operatorCardSelected
                                    ]}
                                    onPress={() => setSelectedOperator(operator)}
                                >
                                    <Text style={styles.operatorName}>{operator.name}</Text>
                                    {selectedOperator?.id === operator.id && (
                                        <CheckCircle2 size={20} color="#6C63FF" />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TouchableOpacity
                            style={styles.continueButton}
                            onPress={handleContinue}
                        >
                            <Text style={styles.continueButtonText}>Continue</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {step === 2 && (
                    <View style={styles.plansContainer}>
                        <Text style={styles.sectionTitle}>Choose a Plan</Text>
                        <Text style={styles.operatorInfo}>{selectedOperator?.name} â€¢ {mobileNumber}</Text>

                        {/* Category Tabs */}
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.categoryTabs}
                        >
                            {categories.map((category) => (
                                <TouchableOpacity
                                    key={category}
                                    style={[
                                        styles.categoryTab,
                                        selectedCategory === category && styles.categoryTabActive
                                    ]}
                                    onPress={() => setSelectedCategory(category)}
                                >
                                    <Text style={[
                                        styles.categoryTabText,
                                        selectedCategory === category && styles.categoryTabTextActive
                                    ]}>
                                        {category}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        {fetchingPlans ? (
                            <ActivityIndicator size="large" color="#6C63FF" style={{ marginTop: 40 }} />
                        ) : (
                            <FlatList
                                data={filteredPlans}
                                scrollEnabled={false}
                                keyExtractor={(item) => item.id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.planCard}
                                        onPress={() => handleSelectPlan(item)}
                                    >
                                        <View style={styles.planHeader}>
                                            <Text style={styles.planAmount}>â‚¹{item.amount}</Text>
                                            {item.popular && (
                                                <View style={styles.popularBadge}>
                                                    <TrendingUp size={12} color="#FF6B6B" />
                                                    <Text style={styles.popularText}>Popular</Text>
                                                </View>
                                            )}
                                        </View>
                                        <Text style={styles.planValidity}>Validity: {item.validity}</Text>
                                        <Text style={styles.planData}>{item.data}</Text>
                                        <Text style={styles.planDescription}>{item.description}</Text>
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={
                                    <Text style={styles.emptyText}>No plans available in this category</Text>
                                }
                            />
                        )}
                    </View>
                )}

                {step === 3 && selectedPlan && (
                    <View style={styles.confirmContainer}>
                        <Text style={styles.sectionTitle}>Confirm Recharge</Text>

                        <View style={styles.confirmCard}>
                            <View style={styles.confirmRow}>
                                <Text style={styles.confirmLabel}>Mobile Number</Text>
                                <Text style={styles.confirmValue}>{mobileNumber}</Text>
                            </View>
                            <View style={styles.confirmRow}>
                                <Text style={styles.confirmLabel}>Operator</Text>
                                <Text style={styles.confirmValue}>{selectedOperator?.name}</Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.confirmRow}>
                                <Text style={styles.confirmLabel}>Plan Amount</Text>
                                <Text style={styles.confirmValueBold}>â‚¹{selectedPlan.amount}</Text>
                            </View>
                            <View style={styles.confirmRow}>
                                <Text style={styles.confirmLabel}>Validity</Text>
                                <Text style={styles.confirmValue}>{selectedPlan.validity}</Text>
                            </View>
                            <View style={styles.confirmRow}>
                                <Text style={styles.confirmLabel}>Data</Text>
                                <Text style={styles.confirmValue}>{selectedPlan.data}</Text>
                            </View>
                            <Text style={styles.planDescriptionConfirm}>{selectedPlan.description}</Text>
                        </View>

                        <View style={styles.footer}>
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
                        </View>
                    </View>
                )}
            </ScrollView>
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
    stepIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 30,
    },
    stepDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#333',
    },
    stepDotActive: {
        backgroundColor: '#6C63FF',
    },
    stepLine: {
        width: 40,
        height: 2,
        backgroundColor: '#333',
    },
    stepLineActive: {
        backgroundColor: '#6C63FF',
    },
    formContainer: {
        flex: 1,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#6C63FF20',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 32,
        alignSelf: 'center',
    },
    label: {
        fontSize: 14,
        color: '#888',
        marginBottom: 10,
        marginLeft: 4,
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
    operatorGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 32,
    },
    operatorCard: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        borderWidth: 2,
        borderColor: '#333',
        alignItems: 'center',
    },
    operatorCardSelected: {
        borderColor: '#6C63FF',
        backgroundColor: '#6C63FF20',
    },
    operatorName: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    continueButton: {
        backgroundColor: '#6C63FF',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 'auto',
    },
    continueButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    plansContainer: {
        flex: 1,
    },
    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    operatorInfo: {
        fontSize: 14,
        color: '#888',
        marginBottom: 20,
    },
    categoryTabs: {
        marginBottom: 20,
    },
    categoryTab: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        marginRight: 10,
    },
    categoryTabActive: {
        backgroundColor: '#6C63FF',
    },
    categoryTabText: {
        color: '#888',
        fontSize: 14,
        fontWeight: '600',
    },
    categoryTabTextActive: {
        color: '#fff',
    },
    planCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 20,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#333',
    },
    planHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    planAmount: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    popularBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FF6B6B20',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    popularText: {
        color: '#FF6B6B',
        fontSize: 11,
        fontWeight: '600',
    },
    planValidity: {
        fontSize: 14,
        color: '#888',
        marginBottom: 4,
    },
    planData: {
        fontSize: 16,
        color: '#6C63FF',
        fontWeight: '600',
        marginBottom: 8,
    },
    planDescription: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    emptyText: {
        color: '#666',
        textAlign: 'center',
        marginTop: 40,
        fontSize: 14,
    },
    confirmContainer: {
        flex: 1,
    },
    confirmCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        padding: 24,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: '#333',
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
        color: '#fff',
        fontWeight: '500',
    },
    confirmValueBold: {
        fontSize: 18,
        color: '#6C63FF',
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#333',
        marginVertical: 16,
    },
    planDescriptionConfirm: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
        marginTop: 8,
    },
    footer: {
        marginTop: 'auto',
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
        backgroundColor: '#6C63FF',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    rechargeButtonDisabled: {
        backgroundColor: '#333',
        shadowOpacity: 0,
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
    successTo: {
        fontSize: 18,
        color: '#888',
        marginBottom: 4,
    },
    billerNumber: {
        fontSize: 16,
        color: '#666',
        marginBottom: 8,
    },
    planDetails: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        marginBottom: 24,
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
});
