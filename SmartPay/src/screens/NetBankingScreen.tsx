import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Image,
    SafeAreaView,
    StatusBar,
    Platform
} from 'react-native';
import { ArrowLeft, Search, Building2, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';

interface NetBankingScreenProps {
    navigation: any;
    route: any;
}

const POPULAR_BANKS = [
    { id: 'hdfc', name: 'HDFC Bank', logo: 'https://logo.clearbit.com/hdfcbank.com', color: '#004C8F' },
    { id: 'sbi', name: 'SBI', logo: 'https://logo.clearbit.com/sbi.co.in', color: '#2F5F9E' },
    { id: 'icici', name: 'ICICI Bank', logo: 'https://logo.clearbit.com/icicibank.com', color: '#F37E20' },
    { id: 'axis', name: 'Axis Bank', logo: 'https://logo.clearbit.com/axisbank.com', color: '#97144D' },
    { id: 'kotak', name: 'Kotak Bank', logo: 'https://logo.clearbit.com/kotak.com', color: '#ED1C24' },
];

const OTHER_BANKS = [
    { id: 'bob', name: 'Bank of Baroda' },
    { id: 'pnb', name: 'Punjab National Bank' },
    { id: 'canara', name: 'Canara Bank' },
    { id: 'indusind', name: 'IndusInd Bank' },
    { id: 'yes', name: 'Yes Bank' },
    { id: 'idfc', name: 'IDFC First Bank' },
    { id: 'union', name: 'Union Bank of India' },
    { id: 'idbi', name: 'IDBI Bank' },
];

export default function NetBankingScreen({ navigation, route }: NetBankingScreenProps) {
    const { colors, isDark } = useTheme();
    const { amount, userId, ...otherParams } = route.params;
    const [searchQuery, setSearchQuery] = useState('');

    const handleBankSelect = (bank: any) => {
        navigation.navigate('BankLogin', {
            bank,
            amount,
            userId,
            ...otherParams
        });
    };

    const filteredOtherBanks = OTHER_BANKS.filter(bank =>
        bank.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Net Banking</Text>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* Search Bar */}
                <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Search size={20} color={colors.textSecondary} />
                    <TextInput
                        style={[styles.searchInput, { color: colors.text }]}
                        placeholder="Search for your bank"
                        placeholderTextColor={colors.textTertiary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Popular Banks Grid */}
                {!searchQuery && (
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Popular Banks</Text>
                        <View style={styles.gridContainer}>
                            {POPULAR_BANKS.map((bank) => (
                                <TouchableOpacity
                                    key={bank.id}
                                    style={[styles.gridItem, { backgroundColor: colors.card, borderColor: colors.border }]}
                                    onPress={() => handleBankSelect(bank)}
                                >
                                    <View style={[styles.logoPlaceholder, { backgroundColor: bank.color + '15' }]}>
                                        <Building2 size={24} color={bank.color} />
                                    </View>
                                    <Text style={[styles.gridItemText, { color: colors.text }]}>{bank.name}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* All Banks List */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Other Banks</Text>
                    <FlatList
                        data={filteredOtherBanks}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                style={[styles.listItem, { borderBottomColor: colors.border }]}
                                onPress={() => handleBankSelect(item)}
                            >
                                <View style={styles.bankInfo}>
                                    <View style={[styles.smallIcon, { backgroundColor: colors.border }]}>
                                        <Building2 size={16} color={colors.textSecondary} />
                                    </View>
                                    <Text style={[styles.listItemText, { color: colors.text }]}>{item.name}</Text>
                                </View>
                                <ChevronRight size={20} color={colors.textTertiary} />
                            </TouchableOpacity>
                        )}
                        contentContainerStyle={{ paddingBottom: 20 }}
                    />
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        paddingTop: Platform.OS === 'android' ? 40 : 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    backButton: {
        marginRight: 16,
        padding: 8,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 24,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 16,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    gridItem: {
        width: '31%', // roughly 3 columns
        aspectRatio: 1,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        padding: 8,
    },
    logoPlaceholder: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    gridItemText: {
        fontSize: 12,
        fontWeight: '500',
        textAlign: 'center',
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    bankInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    smallIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    listItemText: {
        fontSize: 16,
        fontWeight: '500',
    },
});
