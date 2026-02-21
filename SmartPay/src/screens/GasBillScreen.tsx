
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
    FlatList
} from 'react-native';
import {
    ArrowLeft,
    Flame,
    ChevronRight,
    Search
} from 'lucide-react-native';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

interface GasBillScreenProps {
    navigation: any;
    route: any;
}

interface GasProvider {
    id: string;
    name: string;
    type: 'PNG' | 'LPG'; // Piped Natural Gas or Cylinder
    paramName: string; // e.g., 'BP Number', 'CRN Number'
}

export default function GasBillScreen({ navigation, route }: GasBillScreenProps) {
    const { colors, isDark } = useTheme();
    const { userId } = route.params;

    // State
    const [step, setStep] = useState(1); // 1: Select Provider, 2: Enter Details, 3: Bill Summary
    const [providers, setProviders] = useState<GasProvider[]>([]);
    const [filteredProviders, setFilteredProviders] = useState<GasProvider[]>([]);
    const [selectedProvider, setSelectedProvider] = useState<GasProvider | null>(null);
    const [consumerNumber, setConsumerNumber] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchingBill, setFetchingBill] = useState(false);
    const [billDetails, setBillDetails] = useState<any>(null);

    useEffect(() => {
        fetchGasProviders();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            setFilteredProviders(
                providers.filter(p =>
                    p.name.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        } else {
            setFilteredProviders(providers);
        }
    }, [searchQuery, providers]);

    const fetchGasProviders = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/bills/gas-providers`);
            const data = await response.json();
            if (data.success) {
                setProviders(data.providers);
                setFilteredProviders(data.providers);
            }
        } catch (error) {
            console.error('Error fetching gas providers:', error);
            // Fallback
            const fallbackProviders: GasProvider[] = [
                { id: 'igl', name: 'Indraprastha Gas Limited (IGL)', type: 'PNG', paramName: 'BP Number' },
                { id: 'mgl', name: 'Mahanagar Gas Limited (MGL)', type: 'PNG', paramName: 'CA Number' },
                { id: 'adani', name: 'Adani Total Gas', type: 'PNG', paramName: 'Customer ID' },
                { id: 'gujarat', name: 'Gujarat Gas Limited', type: 'PNG', paramName: 'Customer ID' },
                { id: 'gail', name: 'GAIL Gas Limited', type: 'PNG', paramName: 'BP Number' },
                { id: 'torrent', name: 'Torrent Gas', type: 'PNG', paramName: 'Customer ID' },
            ];
            setProviders(fallbackProviders);
            setFilteredProviders(fallbackProviders);
        } finally {
            setLoading(false);
        }
    };

    const handleProviderSelect = (provider: GasProvider) => {
        setSelectedProvider(provider);
        setStep(2);
        setConsumerNumber('');
        setBillDetails(null);
    };

    const handleFetchBill = async () => {
        if (!consumerNumber) {
            Alert.alert('Required', `Please enter your ${selectedProvider?.paramName}`);
            return;
        }

        setFetchingBill(true);
        // Simulate API call for bill fetch
        setTimeout(() => {
            const mockAmount = Math.floor(Math.random() * 2000) + 300;
            const mockDetails = {
                consumerName: 'Rajesh Kumar',
                billNumber: 'GAS-' + Date.now().toString().slice(-6),
                billDate: new Date().toLocaleDateString(),
                dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toLocaleDateString(),
                amount: mockAmount,
                isDue: true
            };
            setBillDetails(mockDetails);
            setFetchingBill(false);
            setStep(3);
        }, 1500);
    };

    const handlePayment = () => {
        navigation.navigate('RechargePayment', {
            userId,
            amount: billDetails?.amount,
            billNumber: consumerNumber,
            billDetails: billDetails,
            billerName: selectedProvider?.name,
            serviceProvider: selectedProvider?.name,
            category: 'Gas'
        });
    };

    // Step 1: Select Provider
    if (step === 1) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Gas Bill Payment</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.searchContainer}>
                    <Search size={20} color={colors.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text, backgroundColor: colors.card }]}
                        placeholder="Search Gas Provider"
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.listContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Select Gas Provider</Text>
                    {loading ? (
                        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                    ) : (
                        <FlatList
                            data={filteredProviders}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.providerItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    onPress={() => handleProviderSelect(item)}
                                >
                                    <View style={styles.providerIconContainer}>
                                        <Flame size={24} color={colors.primary} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.providerName, { color: colors.text }]}>{item.name}</Text>
                                        <Text style={[styles.providerType, { color: colors.textSecondary }]}>{item.type === 'PNG' ? 'Piped Gas' : 'LPG Cylinder'}</Text>
                                    </View>
                                    <ChevronRight size={20} color={colors.textSecondary} />
                                </TouchableOpacity>
                            )}
                        />
                    )}
                </View>
            </View>
        );
    }

    // Step 2: Enter Details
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
                        <Flame size={32} color={colors.primary} />
                        <Text style={[styles.selectedName, { color: colors.text }]}>{selectedProvider?.name}</Text>
                        <TouchableOpacity onPress={() => setStep(1)}>
                            <Text style={styles.changeLink}>Change</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.label, { color: colors.textSecondary }]}>{selectedProvider?.paramName}</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={consumerNumber}
                        onChangeText={setConsumerNumber}
                        placeholder={`Enter ${selectedProvider?.paramName}`}
                        placeholderTextColor={colors.textSecondary}
                    />

                    <TouchableOpacity
                        style={[styles.continueButton, { backgroundColor: colors.primary }, !consumerNumber && styles.disabledButton]}
                        onPress={handleFetchBill}
                        disabled={!consumerNumber || fetchingBill}
                    >
                        {fetchingBill ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.buttonText}>Fetch Bill</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </View>
        );
    }

    // Step 3: Bill Summary
    if (step === 3) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setStep(2)} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Bill Summary</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={[styles.confirmCard, { backgroundColor: colors.card }]}>
                    <View style={styles.billHeader}>
                        <Text style={[styles.billTitle, { color: colors.textSecondary }]}>Total Due Amount</Text>
                        <Text style={[styles.billAmount, { color: colors.text }]}>â‚¹{billDetails?.amount}</Text>
                        <Text style={[styles.dueDate, { color: '#FF5252' }]}>Due Date: {billDetails?.dueDate}</Text>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.detailRow}>
                        <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Consumer Name</Text>
                        <Text style={[styles.detailValue, { color: colors.text }]}>{billDetails?.consumerName}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Bill Date</Text>
                        <Text style={[styles.detailValue, { color: colors.text }]}>{billDetails?.billDate}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Bill Number</Text>
                        <Text style={[styles.detailValue, { color: colors.text }]}>{billDetails?.billNumber}</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.continueButton, { backgroundColor: colors.primary, marginHorizontal: 20 }]}
                    onPress={handlePayment}
                >
                    <Text style={styles.buttonText}>Pay Bill</Text>
                </TouchableOpacity>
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
    providerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    providerIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(230, 126, 34, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    providerName: {
        fontSize: 16,
        fontWeight: '500',
    },
    providerType: {
        fontSize: 12,
        marginTop: 2,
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
        fontSize: 16,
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
    confirmCard: {
        margin: 20,
        borderRadius: 20,
        padding: 24,
    },
    billHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    billTitle: {
        fontSize: 14,
        marginBottom: 8,
    },
    billAmount: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    dueDate: {
        fontSize: 12,
        fontWeight: '600',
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
});
