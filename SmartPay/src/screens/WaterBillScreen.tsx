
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
    Droplets,
    CheckCircle2,
    ChevronRight,
    Search,
    ShieldCheck,
    CreditCard
} from 'lucide-react-native';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';

interface WaterBillScreenProps {
    navigation: any;
    route: any;
}

interface WaterBoard {
    id: string;
    name: string;
    state: string;
    paramName: string; // e.g., 'K Number', 'RR Number', 'Consumer No'
}

export default function WaterBillScreen({ navigation, route }: WaterBillScreenProps) {
    const { colors, isDark } = useTheme();
    const { userId } = route.params;

    // State
    const [step, setStep] = useState(1); // 1: Select Board, 2: Enter Details, 3: Bill Summary, 4: Confirm
    const [boards, setBoards] = useState<WaterBoard[]>([]);
    const [filteredBoards, setFilteredBoards] = useState<WaterBoard[]>([]);
    const [selectedBoard, setSelectedBoard] = useState<WaterBoard | null>(null);
    const [consumerNumber, setConsumerNumber] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [fetchingBill, setFetchingBill] = useState(false);
    const [billDetails, setBillDetails] = useState<any>(null);

    useEffect(() => {
        fetchWaterBoards();
    }, []);

    useEffect(() => {
        if (searchQuery) {
            setFilteredBoards(
                boards.filter(board =>
                    board.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    board.state.toLowerCase().includes(searchQuery.toLowerCase())
                )
            );
        } else {
            setFilteredBoards(boards);
        }
    }, [searchQuery, boards]);

    const fetchWaterBoards = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}/bills/water-boards`);
            const data = await response.json();
            if (data.success) {
                setBoards(data.boards);
                setFilteredBoards(data.boards);
            }
        } catch (error) {
            console.error('Error fetching water boards:', error);
            // Fallback
            const fallbackBoards = [
                { id: 'djb', name: 'Delhi Jal Board', state: 'Delhi', paramName: 'K Number' },
                { id: 'bwssb', name: 'Bangalore Water Supply (BWSSB)', state: 'Karnataka', paramName: 'RR Number' },
                { id: 'hmwssb', name: 'Hyderabad Metro Water (HMWSSB)', state: 'Telangana', paramName: 'CAN Number' },
                { id: 'mcgm', name: 'MCGM Water Department', state: 'Maharashtra', paramName: 'Consumer No' },
                { id: 'kwa', name: 'Kerala Water Authority', state: 'Kerala', paramName: 'Consumer ID' },
                { id: 'twad', name: 'Tamil Nadu Water Board', state: 'Tamil Nadu', paramName: 'Connection No' },
                { id: 'phed', name: 'PHED Rajasthan', state: 'Rajasthan', paramName: 'Consumer ID' },
                { id: 'mp-jal', name: 'MP Jal Nigam', state: 'Madhya Pradesh', paramName: 'Consumer ID' },
                { id: 'hsud', name: 'Haryana Urban Development', state: 'Haryana', paramName: 'Consumer ID' },
            ];
            setBoards(fallbackBoards);
            setFilteredBoards(fallbackBoards);
        } finally {
            setLoading(false);
        }
    };

    const handleBoardSelect = (board: WaterBoard) => {
        setSelectedBoard(board);
        setStep(2);
        setConsumerNumber('');
        setBillDetails(null);
    };

    const handleFetchBill = async () => {
        if (!consumerNumber) {
            Alert.alert('Required', `Please enter your ${selectedBoard?.paramName}`);
            return;
        }

        setFetchingBill(true);
        // Simulate API call for bill fetch
        setTimeout(() => {
            const mockAmount = Math.floor(Math.random() * 1000) + 100;
            const mockDetails = {
                consumerName: 'Aditi Sharma',
                billNumber: 'WB-' + Date.now().toString().slice(-6),
                billDate: new Date().toLocaleDateString(),
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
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
            billerName: selectedBoard?.name,
            serviceProvider: selectedBoard?.name,
            category: 'Water'
        });
    };

    // Step 1: Select Board
    if (step === 1) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Water Bill</Text>
                    <View style={{ width: 40 }} />
                </View>

                <View style={styles.searchContainer}>
                    <Search size={20} color={colors.textSecondary} style={styles.searchIcon} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text, backgroundColor: colors.card }]}
                        placeholder="Search Water Board"
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.listContainer}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Select Water Board</Text>
                    {loading ? (
                        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
                    ) : (
                        <FlatList
                            data={filteredBoards}
                            keyExtractor={(item) => item.id}
                            showsVerticalScrollIndicator={false}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[styles.boardItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    onPress={() => handleBoardSelect(item)}
                                >
                                    <View style={styles.boardIconContainer}>
                                        <Droplets size={24} color={colors.primary} />
                                    </View>
                                    <View>
                                        <Text style={[styles.boardName, { color: colors.text }]}>{item.name}</Text>
                                        <Text style={[styles.boardState, { color: colors.textSecondary }]}>{item.state}</Text>
                                    </View>
                                    <View style={{ flex: 1 }} />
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
                        <Droplets size={32} color={colors.primary} />
                        <Text style={[styles.selectedName, { color: colors.text }]}>{selectedBoard?.name}</Text>
                        <TouchableOpacity onPress={() => setStep(1)}>
                            <Text style={styles.changeLink}>Change</Text>
                        </TouchableOpacity>
                    </View>

                    <Text style={[styles.label, { color: colors.textSecondary }]}>{selectedBoard?.paramName}</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={consumerNumber}
                        onChangeText={setConsumerNumber}
                        placeholder={`Enter ${selectedBoard?.paramName}`}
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
    boardItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    boardIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(52, 152, 219, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    boardName: {
        fontSize: 16,
        fontWeight: '500',
    },
    boardState: {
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
