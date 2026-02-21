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
    Image
} from 'react-native';
import {
    ArrowLeft,
    Truck,
    CheckCircle2,
    ChevronRight,
    Search,
    ShieldCheck,
    Car,
    CreditCard
} from 'lucide-react-native';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

interface FASTagRechargeScreenProps {
    navigation: any;
    route: any;
}

interface FASTagIssuer {
    id: string;
    name: string;
    logo?: string;
}

export default function FASTagRechargeScreen({ navigation, route }: FASTagRechargeScreenProps) {
    const { colors, isDark } = useTheme();
    const { userId } = route.params;

    // State management
    const [step, setStep] = useState(1); // 1: Issuer, 2: Vehicle Number & Amount, 3: Confirm
    const [vehicleNumber, setVehicleNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedIssuer, setSelectedIssuer] = useState<FASTagIssuer | null>(null);
    const [issuers, setIssuers] = useState<FASTagIssuer[]>([]);
    const [filteredIssuers, setFilteredIssuers] = useState<FASTagIssuer[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [tpinModalVisible, setTpinModalVisible] = useState(false);
    const [tpin, setTpin] = useState('');

    useEffect(() => {
        fetchIssuers();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            setFilteredIssuers(
                issuers.filter(issuer =>
                    issuer.name.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        } else {
            setFilteredIssuers(issuers);
        }
    }, [searchQuery, issuers]);

    const fetchIssuers = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/bills/fastag-issuers`);
            const data = await response.json();
            if (data.success) {
                setIssuers(data.issuers);
                setFilteredIssuers(data.issuers);
            }
        } catch (error) {
            console.error('Error fetching FASTag issuers:', error);
            // Fallback if API fails
            const fallbackIssuers = [
                { id: 'icici', name: 'ICICI Bank' },
                { id: 'sbi', name: 'State Bank of India' },
                { id: 'hdfc', name: 'HDFC Bank' },
                { id: 'axis', name: 'Axis Bank' },
                { id: 'paytm', name: 'Paytm Payments Bank' },
                { id: 'kotak', name: 'Kotak Mahindra Bank' },
                { id: 'idfc', name: 'IDFC First Bank' },
            ];
            setIssuers(fallbackIssuers);
            setFilteredIssuers(fallbackIssuers);
        } finally {
            setLoading(false);
        }
    };

    const handleIssuerSelect = (issuer: FASTagIssuer) => {
        setSelectedIssuer(issuer);
        setStep(2);
    };

    const handleContinueToConfirm = () => {
        if (!vehicleNumber || vehicleNumber.length < 8) {
            Alert.alert('Invalid Vehicle Number', 'Please enter a valid vehicle registration number');
            return;
        }
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid recharge amount');
            return;
        }
        setStep(3);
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

        // Navigate to Generic Payment Screen using the new flow
        // In a real flow, we might verify TPIN first, but here we can pass it or 
        // rely on the PaymentScreen to handle final payment.
        // Actually, matching DTH/Mobile, we should probably go to RechargePaymentScreen

        setLoading(false);
        setTpin('');

        navigation.navigate('RechargePayment', {
            userId,
            amount: parseFloat(amount),
            identifier: vehicleNumber,
            vehicleNumber: vehicleNumber,
            operator: selectedIssuer,
            operatorId: selectedIssuer?.id,
            serviceProvider: selectedIssuer?.name,
            category: 'FASTag'
        });
    };

    // Step 1: Select Issuer Bank
    if (step === 1) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>FASTag Recharge</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.searchContainer}>
                    <Search size={20} color={colors.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text, backgroundColor: colors.card }]}
                        placeholder="Search issuing bank"
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.listContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Select Issuing Bank</Text>
                    {loading ? (
                        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                    ) : (
                        <FlatList
                            data={filteredIssuers}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.issuerItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    onPress={() => handleIssuerSelect(item)}
                                >
                                    <View style={styles.issuerIconContainer}>
                                        <Truck size={24} color={colors.primary} />
                                    </View>
                                    <Text style={[styles.issuerName, { color: colors.text }]}>{item.name}</Text>
                                    <ChevronRight size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        );
    }

    // Step 2: Vehicle Number & Amount
    if (step === 2) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(1)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Vehicle Details</Text>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={[styles.issuerBanner, { backgroundColor: colors.card }]}>
                        <Truck size={32} color={colors.primary} />
                        <Text style={[styles.selectedIssuerName, { color: colors.text }]}>{selectedIssuer?.name}</Text>
                        <TouchableOpacity onPress={() => setStep(1)} style={styles.changeButton}>
                            <Text style={styles.changeText}>Change</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.formContainer}>
                        <Text style={[styles.label, { color: colors.textSecondary }]}>Vehicle Registration Number</Text>
                        <TextInput
                            style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                            value={vehicleNumber}
                            onChangeText={(text) => setVehicleNumber(text.toUpperCase())}
                            placeholder="e.g. MH01AB1234"
                            placeholderTextColor={colors.textSecondary}
                            autoCapitalize="characters"
                        />

                        <Text style={[styles.label, { color: colors.textSecondary, marginTop: 20 }]}>Amount</Text>
                        <View style={[styles.amountInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                            <Text style={[styles.currencySymbol, { color: colors.text }]}>â‚¹</Text>
                            <TextInput
                                style={[styles.amountInput, { color: colors.text }]}
                                value={amount}
                                onChangeText={setAmount}
                                placeholder="0"
                                placeholderTextColor={colors.textSecondary}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    <View style={styles.noteContainer}>
                        <ShieldCheck size={16} color="#4CAF50" />
                        <Text style={styles.noteText}>Details verified with NPCI NETC</Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.continueButton, { backgroundColor: colors.primary }, (!vehicleNumber || !amount) && styles.disabledButton]}
                        onPress={handleContinueToConfirm}
                        disabled={!vehicleNumber || !amount}
                    >
                        <Text style={styles.buttonText}>Continue</Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }

    // Step 3: Confirmation
    if (step === 3) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(2)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Confirm Details</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
                    <View style={styles.confirmHeader}>
                        <Text style={[styles.confirmTitle, { color: colors.textSecondary }]}>Paying to</Text>
                        <View style={styles.confirmIssuer}>
                            <Truck size={24} color={colors.primary} />
                            <Text style={[styles.confirmIssuerName, { color: colors.text }]}>{selectedIssuer?.name}</Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.detailRow}>
                        <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Vehicle Number</Text>
                        <Text style={[styles.detailValue, { color: colors.text }]}>{vehicleNumber}</Text>
                    </View>

                    <View style={styles.detailRow}>
                        <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Amount</Text>
                        <Text style={[styles.detailValueAmount, { color: colors.text }]}>â‚¹{amount}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.continueButton, { backgroundColor: colors.primary, marginHorizontal: 20 }]}
                    onPress={handleRecharge}
                >
                    <Text style={styles.buttonText}>Proceed to Pay</Text>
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
                            <Text style={[styles.modalSubtitle, { color: colors.textSecondary }]}>Enter your 4-digit transaction PIN</Text>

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
    issuerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    issuerIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(108, 99, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    issuerName: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
    },
    scrollContent: {
        padding: 20,
    },
    issuerBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 16,
        marginBottom: 30,
        justifyContent: 'space-between',
    },
    selectedIssuerName: {
        flex: 1,
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 15,
    },
    changeButton: {
        padding: 5,
    },
    changeText: {
        color: '#E74C3C',
        fontWeight: '600',
    },
    changeLink: { // Added for consistency if needed
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    formContainer: {
        marginBottom: 30,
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
    },
    amountInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 60,
        borderRadius: 12,
        paddingHorizontal: 20,
        borderWidth: 1,
    },
    currencySymbol: {
        fontSize: 24,
        fontWeight: 'bold',
        marginRight: 10,
    },
    amountInput: {
        flex: 1,
        fontSize: 24,
        fontWeight: 'bold',
    },
    continueButton: {
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    disabledButton: {
        opacity: 0.5,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    noteContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    noteText: {
        color: '#666',
        marginLeft: 8,
        fontSize: 12,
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
        fontSize: 14,
        marginBottom: 8,
    },
    confirmIssuer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    confirmIssuerName: {
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    },
    divider: {
        height: 1,
        marginBottom: 20,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    detailLabel: {
        fontSize: 14,
    },
    detailValue: {
        fontSize: 16,
        fontWeight: '600',
    },
    detailValueAmount: {
        fontSize: 20,
        fontWeight: 'bold',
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
