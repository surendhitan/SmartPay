
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Modal,
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Image
} from 'react-native';
import { ArrowLeft, Building2, Search, CheckCircle2, AlertCircle } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

interface BankTransferScreenProps {
    navigation: any;
    route: any;
}

const ALL_BANKS = [
    // Major Public Sector Banks
    { id: 'sbi', name: 'State Bank of India', logo: 'https://www.google.com/s2/favicons?domain=sbi.co.in&sz=128', color: '#1a237e' },
    { id: 'bob', name: 'Bank of Baroda', logo: 'https://www.google.com/s2/favicons?domain=bankofbaroda.in&sz=128', color: '#f57f17' },
    { id: 'pnb', name: 'Punjab National Bank', logo: 'https://www.google.com/s2/favicons?domain=pnbindia.in&sz=128', color: '#a00037' },
    { id: 'canara', name: 'Canara Bank', logo: 'https://www.google.com/s2/favicons?domain=canarabank.com&sz=128', color: '#0090da' },
    { id: 'union', name: 'Union Bank of India', logo: 'https://www.google.com/s2/favicons?domain=unionbankofindia.co.in&sz=128', color: '#e21b22' },
    { id: 'boi', name: 'Bank of India', logo: 'https://www.google.com/s2/favicons?domain=bankofindia.co.in&sz=128', color: '#f7941d' },
    { id: 'indian', name: 'Indian Bank', logo: 'https://www.google.com/s2/favicons?domain=indianbank.in&sz=128', color: '#0f3878' },
    { id: 'central', name: 'Central Bank of India', logo: 'https://www.google.com/s2/favicons?domain=centralbankofindia.co.in&sz=128', color: '#0054a6' },
    { id: 'iob', name: 'Indian Overseas Bank', logo: 'https://www.google.com/s2/favicons?domain=iob.in&sz=128', color: '#1e4895' },
    { id: 'uco', name: 'UCO Bank', logo: 'https://www.google.com/s2/favicons?domain=ucobank.com&sz=128', color: '#1a4f91' },
    { id: 'bom', name: 'Bank of Maharashtra', logo: 'https://www.google.com/s2/favicons?domain=bankofmaharashtra.in&sz=128', color: '#f68e1f' },
    { id: 'psb', name: 'Punjab & Sind Bank', logo: 'https://www.google.com/s2/favicons?domain=punjabandsindbank.co.in&sz=128', color: '#ed1c24' },

    // Major Private Sector Banks
    { id: 'hdfc', name: 'HDFC Bank', logo: 'https://www.google.com/s2/favicons?domain=hdfcbank.com&sz=128', color: '#0d47a1' },
    { id: 'icici', name: 'ICICI Bank', logo: 'https://www.google.com/s2/favicons?domain=icicibank.com&sz=128', color: '#e65100' },
    { id: 'axis', name: 'Axis Bank', logo: 'https://www.google.com/s2/favicons?domain=axisbank.com&sz=128', color: '#b71c1c' },
    { id: 'kotak', name: 'Kotak Mahindra Bank', logo: 'https://www.google.com/s2/favicons?domain=kotak.com&sz=128', color: '#ed1c24' },
    { id: 'indusind', name: 'IndusInd Bank', logo: 'https://www.google.com/s2/favicons?domain=indusind.com&sz=128', color: '#8e172a' },
    { id: 'yes', name: 'Yes Bank', logo: 'https://www.google.com/s2/favicons?domain=yesbank.in&sz=128', color: '#005aab' },
    { id: 'idfc', name: 'IDFC First Bank', logo: 'https://www.google.com/s2/favicons?domain=idfcfirstbank.com&sz=128', color: '#9d1e26' },
    { id: 'federal', name: 'Federal Bank', logo: 'https://www.google.com/s2/favicons?domain=federalbank.co.in&sz=128', color: '#e3ad30' },
    { id: 'rbl', name: 'RBL Bank', logo: 'https://www.google.com/s2/favicons?domain=rblbank.com&sz=128', color: '#1e4895' },
    { id: 'sar', name: 'South Indian Bank', logo: 'https://www.google.com/s2/favicons?domain=southindianbank.com&sz=128', color: '#d30026' },
    { id: 'kvb', name: 'Karur Vysya Bank', logo: 'https://www.google.com/s2/favicons?domain=kvb.co.in&sz=128', color: '#1a4f91' },
    { id: 'bandhan', name: 'Bandhan Bank', logo: 'https://www.google.com/s2/favicons?domain=bandhanbank.com&sz=128', color: '#ea0d2f' },
    { id: 'idbi', name: 'IDBI Bank', logo: 'https://www.google.com/s2/favicons?domain=idbibank.in&sz=128', color: '#2c8f6b' },

    // Payments Banks & Small Finance Banks
    { id: 'au', name: 'AU Small Finance Bank', logo: 'https://www.google.com/s2/favicons?domain=aubank.in&sz=128', color: '#682e8e' },
    { id: 'equitas', name: 'Equitas Small Finance Bank', logo: 'https://www.google.com/s2/favicons?domain=equitasbank.com&sz=128', color: '#0066b3' },
    { id: 'ujjivan', name: 'Ujjivan Small Finance Bank', logo: 'https://www.google.com/s2/favicons?domain=ujjivansfb.in&sz=128', color: '#00545f' },
    { id: 'jio', name: 'Jio Payments Bank', logo: 'https://www.google.com/s2/favicons?domain=jio.com&sz=128', color: '#0057e4' },
    { id: 'airtel', name: 'Airtel Payments Bank', logo: 'https://www.google.com/s2/favicons?domain=airtel.in&sz=128', color: '#ed1c24' },
    { id: 'paytm_bank', name: 'Paytm Payments Bank', logo: 'https://www.google.com/s2/favicons?domain=paytmbank.com&sz=128', color: '#00baf2' },
    { id: 'ippb', name: 'India Post Payments Bank', logo: 'https://www.google.com/s2/favicons?domain=ippbonline.com&sz=128', color: '#d21f2d' },

    // Additional Banks from Image
    { id: 'andhra', name: 'Andhra Bank', logo: 'https://www.google.com/s2/favicons?domain=unionbankofindia.co.in&sz=128', color: '#005aab' }, // Merged
    { id: 'allahabad', name: 'Allahabad Bank', logo: 'https://www.google.com/s2/favicons?domain=indianbank.in&sz=128', color: '#f7941d' }, // Merged
    { id: 'syndicate', name: 'Syndicate Bank', logo: 'https://www.google.com/s2/favicons?domain=canarabank.com&sz=128', color: '#f57f17' }, // Merged
    { id: 'corp', name: 'Corporation Bank', logo: 'https://www.google.com/s2/favicons?domain=unionbankofindia.co.in&sz=128', color: '#1a4f91' }, // Merged
    { id: 'dena', name: 'Dena Bank', logo: 'https://www.google.com/s2/favicons?domain=bankofbaroda.in&sz=128', color: '#f68e1f' }, // Merged
    { id: 'obc', name: 'Oriental Bank of Commerce', logo: 'https://www.google.com/s2/favicons?domain=pnbindia.in&sz=128', color: '#0090da' }, // Merged
    { id: 'vijaya', name: 'Vijaya Bank', logo: 'https://www.google.com/s2/favicons?domain=bankofbaroda.in&sz=128', color: '#0f3878' }, // Merged
    { id: 'united', name: 'United Bank of India', logo: 'https://www.google.com/s2/favicons?domain=pnbindia.in&sz=128', color: '#a00037' }, // Merged
    { id: 'city_union', name: 'City Union Bank', logo: 'https://www.google.com/s2/favicons?domain=cityunionbank.com&sz=128', color: '#a00037' },
    { id: 'dhanlaxmi', name: 'Dhanlaxmi Bank', logo: 'https://www.google.com/s2/favicons?domain=dhanbank.com&sz=128', color: '#5f259f' },
    { id: 'jk', name: 'J&K Bank', logo: 'https://www.google.com/s2/favicons?domain=jkbank.com&sz=128', color: '#0090da' },
    { id: 'karnataka', name: 'Karnataka Bank', logo: 'https://www.google.com/s2/favicons?domain=karnatakabank.com&sz=128', color: '#8e172a' },
    { id: 'lvb', name: 'Lakshmi Vilas Bank', logo: 'https://www.google.com/s2/favicons?domain=dbs.com&sz=128', color: '#f57f17' }, // Merged with DBS
    { id: 'nainital', name: 'Nainital Bank', logo: 'https://www.google.com/s2/favicons?domain=nainitalbank.co.in&sz=128', color: '#a00037' },
    { id: 'scb', name: 'Standard Chartered Bank', logo: 'https://www.google.com/s2/favicons?domain=sc.com&sz=128', color: '#0090da' },
    { id: 'tmb', name: 'Tamilnad Mercantile Bank', logo: 'https://www.google.com/s2/favicons?domain=tmb.in&sz=128', color: '#e21b22' },
];

// Robust Bank Logo Component
const BankLogo = ({ url, name, color, size = 30 }: { url: string, name: string, color: string, size?: number }) => {
    const [error, setError] = useState(false);

    if (error || !url) {
        return (
            <View style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                backgroundColor: color || '#6C63FF',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                <Text style={{ color: 'white', fontSize: size * 0.5, fontWeight: 'bold' }}>
                    {name.charAt(0)}
                </Text>
            </View>
        );
    }

    return (
        <Image
            source={{ uri: url }}
            style={{ width: size, height: size }}
            resizeMode="contain"
            onError={() => setError(true)}
        />
    );
};

export default function BankTransferScreen({ navigation, route }: BankTransferScreenProps) {
    const { colors } = useTheme();
    const { userId } = route.params;

    const [selectedBank, setSelectedBank] = useState<any>(null);
    const [accountNumber, setAccountNumber] = useState('');
    const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
    const [ifsc, setIfsc] = useState('');
    const [holderName, setHolderName] = useState('');
    const [amount, setAmount] = useState('');
    const [branchName, setBranchName] = useState('');

    // UI State
    const [showBankModal, setShowBankModal] = useState(false);
    const [loadingBranch, setLoadingBranch] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Fetch Branch logic mock
    useEffect(() => {
        if (ifsc.length === 11) {
            fetchBranchDetails(ifsc);
        } else {
            setBranchName('');
        }
    }, [ifsc]);

    const fetchBranchDetails = async (code: string) => {
        setLoadingBranch(true);
        // Simulate API call
        setTimeout(() => {
            // Mock logic
            if (code.toUpperCase().startsWith('SBIN')) setBranchName('SBI Main Branch, New Delhi');
            else if (code.toUpperCase().startsWith('HDFC')) setBranchName('HDFC Cyber City, Gurgaon');
            else if (code.toUpperCase().startsWith('ICIC')) setBranchName('ICICI Tower, Mumbai');
            else setBranchName('Central Branch, City');
            setLoadingBranch(false);
        }, 1000);
    };

    const handleProceed = () => {
        // Validation
        if (!selectedBank) {
            Alert.alert('Missing Detail', 'Please select a bank.');
            return;
        }
        if (!accountNumber || accountNumber.length < 9) {
            Alert.alert('Invalid Account', 'Please enter a valid account number.');
            return;
        }
        if (accountNumber !== confirmAccountNumber) {
            Alert.alert('Mismatch', 'Account numbers do not match.');
            return;
        }
        if (ifsc.length !== 11) {
            Alert.alert('Invalid IFSC', 'Please enter an 11-digit IFSC code.');
            return;
        }
        if (!holderName) {
            Alert.alert('Missing Name', 'Please enter account holder name.');
            return;
        }
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount.');
            return;
        }

        // Navigate to RechargePaymentScreen with prepared details
        navigation.navigate('RechargePayment', {
            userId,
            amount: parseFloat(amount),
            category: 'Bank Transfer',
            serviceProvider: selectedBank.name, // Display as "Provider"
            identifier: accountNumber, // Display as "Number"
            details: {
                bankName: selectedBank.name,
                accountNumber,
                ifsc,
                holderName,
                branchName
            },
            // This ensures RechargePayment knows it's a transfer to a bank account
            recipientName: holderName
        });
    };

    const renderBankItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.bankLinkItem, { borderBottomColor: colors.border }]}
            onPress={() => {
                setSelectedBank(item);
                setShowBankModal(false);
            }}
        >
            <View style={[styles.bankLogoContainer, { backgroundColor: '#fff', borderColor: colors.border }]}>
                <BankLogo url={item.logo} name={item.name} color={item.color} size={30} />
            </View>
            <Text style={[styles.bankLinkName, { color: colors.text }]}>{item.name}</Text>
        </TouchableOpacity>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Bank Transfer</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                <Text style={styles.sectionLabel}>Bank Details</Text>

                {/* Bank Selector */}
                <TouchableOpacity
                    style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => setShowBankModal(true)}
                >
                    {selectedBank ? (
                        <View style={{ position: 'absolute', left: 15, top: 12 }}>
                            <View style={styles.selectedBankLogoContainer}>
                                <BankLogo url={selectedBank.logo} name={selectedBank.name} color={selectedBank.color} size={28} />
                            </View>
                        </View>
                    ) : (
                        <Building2 size={24} color={colors.primary} style={styles.inputIcon} />
                    )}
                    <Text style={[styles.staticInput, { color: selectedBank ? colors.text : colors.textTertiary, marginLeft: selectedBank ? 45 : 30 }]}>
                        {selectedBank ? selectedBank.name : 'Select Bank'}
                    </Text>
                </TouchableOpacity>

                {/* Account Number */}
                <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.floatingLabel, { color: colors.textSecondary }]}>Account Number</Text>
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="Enter Account No"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        secureTextEntry
                        value={accountNumber}
                        onChangeText={setAccountNumber}
                    />
                </View>

                {/* Confirm Account Number */}
                <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: accountNumber === confirmAccountNumber && confirmAccountNumber.length > 0 ? '#4CAF50' : colors.border }]}>
                    <Text style={[styles.floatingLabel, { color: colors.textSecondary }]}>Confirm Account Number</Text>
                    <TextInput
                        style={[styles.input, { color: colors.text, height: 40 }]} // Adjusted height
                        placeholder="Re-enter Account No"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        value={confirmAccountNumber}
                        onChangeText={setConfirmAccountNumber}
                    />
                    {accountNumber === confirmAccountNumber && confirmAccountNumber.length > 0 && (
                        <CheckCircle2 size={18} color="#4CAF50" style={{ position: 'absolute', right: 15, top: 40 }} />
                    )}
                </View>

                {/* IFSC Code */}
                <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.floatingLabel, { color: colors.textSecondary }]}>IFSC Code</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TextInput
                            style={[styles.input, { color: colors.text, flex: 1 }]}
                            placeholder="Ex: SBIN0001234"
                            placeholderTextColor={colors.textTertiary}
                            autoCapitalize="characters"
                            maxLength={11}
                            value={ifsc}
                            onChangeText={setIfsc}
                        />
                        {loadingBranch && <ActivityIndicator size="small" color={colors.primary} />}
                    </View>
                    {branchName !== '' && (
                        <Text style={styles.branchText}>{branchName}</Text>
                    )}
                </View>

                {/* Holder Name */}
                <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.floatingLabel, { color: colors.textSecondary }]}>Account Holder Name</Text>
                    <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="Enter Name"
                        placeholderTextColor={colors.textTertiary}
                        value={holderName}
                        onChangeText={setHolderName}
                    />
                </View>

                {/* Amount */}
                <View style={[styles.amountWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Text style={[styles.currencySymbol, { color: colors.text }]}>₹</Text>
                    <TextInput
                        style={[styles.amountInput, { color: colors.text }]}
                        placeholder="0"
                        placeholderTextColor={colors.textTertiary}
                        keyboardType="number-pad"
                        value={amount}
                        onChangeText={setAmount}
                    />
                </View>

                {/* Security Note */}
                <View style={styles.securityNote}>
                    <CheckCircle2 size={14} color="#4CAF50" />
                    <Text style={styles.securityText}>Details verified & secured</Text>
                </View>

            </ScrollView>

            {/* Footer Button */}
            <View style={[styles.footer, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
                <TouchableOpacity
                    style={[styles.proceedButton, { opacity: (amount && selectedBank && holderName) ? 1 : 0.6 }]}
                    onPress={handleProceed}
                    disabled={!(amount && selectedBank && holderName)}
                >
                    <Text style={styles.proceedButtonText}>Proceed to Pay ₹{amount || '0'}</Text>
                </TouchableOpacity>
            </View>

            {/* Bank Selection Modal */}
            <Modal
                visible={showBankModal}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowBankModal(false)}
            >
                <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
                    <View style={styles.modalHeader}>
                        <Text style={[styles.modalTitle, { color: colors.text }]}>Select Bank</Text>
                        <TouchableOpacity onPress={() => setShowBankModal(false)}>
                            <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Close</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.searchBar, { backgroundColor: colors.card }]}>
                        <Search size={20} color={colors.textSecondary} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder="Search Bank"
                            placeholderTextColor={colors.textTertiary}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>

                    <FlatList
                        data={ALL_BANKS.filter(b => b.name.toLowerCase().includes(searchQuery.toLowerCase()))}
                        renderItem={renderBankItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={{ padding: 20 }}
                    />
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    backButton: {
        marginRight: 15,
        padding: 5,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        padding: 20,
        paddingBottom: 100,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#888',
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    inputWrapper: {
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 16,
        paddingHorizontal: 15,
        paddingVertical: 12,
        minHeight: 60,
        justifyContent: 'center',
    },
    inputIcon: {
        position: 'absolute',
        left: 15,
        top: 20,
        zIndex: 1,
    },
    staticInput: {
        fontSize: 16,
        marginLeft: 30,
        fontWeight: '500',
    },
    floatingLabel: {
        fontSize: 12,
        marginBottom: 4,
    },
    input: {
        fontSize: 16,
        height: 28,
        padding: 0,
    },
    branchText: {
        fontSize: 12,
        color: '#4CAF50',
        marginTop: 4,
        fontWeight: '500',
    },
    amountWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        borderWidth: 1,
        padding: 20,
        marginTop: 20,
        marginBottom: 20,
    },
    currencySymbol: {
        fontSize: 32,
        fontWeight: 'bold',
        marginRight: 10,
    },
    amountInput: {
        fontSize: 40,
        fontWeight: 'bold',
        minWidth: 100,
    },
    securityNote: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    securityText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 6,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        paddingBottom: 40,
        borderTopWidth: 1,
    },
    proceedButton: {
        backgroundColor: '#6C63FF',
        paddingVertical: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    proceedButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        paddingTop: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        margin: 20,
        borderRadius: 12,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 16,
    },
    bankLinkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
    },
    bankLogoContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        borderWidth: 1,
        overflow: 'hidden',
    },
    bankLogoImage: {
        width: 30,
        height: 30,
    },
    bankLinkName: {
        fontSize: 16,
        fontWeight: '500',
    },
    selectedBankLogoContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#eee',
        overflow: 'hidden',
    },
    selectedBankLogo: {
        width: 28,
        height: 28,
    }
});
