import * as WebBrowser from 'expo-web-browser';
import React, { useState, useEffect } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, ScrollView, FlatList } from 'react-native';
import { ArrowLeft, CheckCircle2, ChevronDown, ShieldCheck, User, Search, AtSign, Smartphone, QrCode } from 'lucide-react-native';
import { API_BASE_URL } from '../config';
import TPINVerificationModal from '../components/TPINVerificationModal';
import * as Contacts from 'expo-contacts';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

WebBrowser.maybeCompleteAuthSession();

export default function PaymentScreen({ route, navigation }: any) {
    const { colors, isDark } = useTheme();
    const { userId: paramUserId, senderId: paramSenderId, mode = 'contact', recipientVpa: initialVpa } = route.params || {};
    const [userId, setUserId] = useState(paramUserId);
    const [senderId, setSenderId] = useState(paramSenderId || paramUserId);

    useEffect(() => {
        const initializeScreen = async () => {
            let currentUserId = userId;

            if (!currentUserId) {
                try {
                    // Try to get userId from multiple sources
                    const storedId = await AsyncStorage.getItem('userId');
                    const storedUserData = await AsyncStorage.getItem('userData');

                    if (storedId) {
                        currentUserId = storedId;
                    } else if (storedUserData) {
                        try {
                            const user = JSON.parse(storedUserData);
                            if (user && user.id) {
                                currentUserId = String(user.id);
                            }
                        } catch (e) {
                            console.error('Error parsing userData', e);
                        }
                    }

                    if (currentUserId) {
                        setUserId(currentUserId);
                        setSenderId(currentUserId);
                    } else {
                        // Silently redirect to login if session is expired
                        navigation.replace('Login');
                        return;
                    }
                } catch (e) {
                    console.error('Failed to retrieve userId');
                }
            }

            // Fetch balance with the resolved userId
            if (currentUserId) {
                fetchBalance(currentUserId);
            }
        };

        initializeScreen();

        // Handle Scan Mode Auto-Advance
        if (mode === 'scan' && initialVpa) {
            setVpa(initialVpa);
            setRecipient({
                name: initialVpa, // Default to VPA if name unknown
                phoneNumber: initialVpa,
                color: '#6C63FF'
            });
            setStep('amount');
        }
    }, [mode, initialVpa]);

    const fetchBalance = async (id?: string) => {
        const targetId = id || userId || paramUserId;
        if (!targetId) return;

        try {
            const res = await fetch(`${API_BASE_URL}/payment/balance/${targetId}`);
            const data = await res.json();
            if (data.success) {
                setWalletBalance(Number(data.balance));
            }
        } catch (error) {
            console.error('Failed to fetch balance', error);
        }
    };

    // State
    const [step, setStep] = useState<'recipient' | 'amount'>('recipient');
    const [recipient, setRecipient] = useState<any>(route.params?.recipient || null);
    const [vpa, setVpa] = useState(initialVpa || '');
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);
    // Success state handled by RechargePaymentScreen now
    const [showTPINModal, setShowTPINModal] = useState(false);
    const [walletBalance, setWalletBalance] = useState<number | null>(null);

    // Contact State
    const [contacts, setContacts] = useState<any[]>([]);
    const [loadingContacts, setLoadingContacts] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Google Auth State
    const [googleContacts, setGoogleContacts] = useState<any[]>([]);
    const [request, response, promptAsync] = Google.useAuthRequest({
        clientId: 'YOUR_EXPO_CLIENT_ID', // Placeholder
        iosClientId: 'YOUR_IOS_CLIENT_ID',
        androidClientId: 'YOUR_ANDROID_CLIENT_ID',
        webClientId: 'YOUR_WEB_CLIENT_ID',
        scopes: ['https://www.googleapis.com/auth/contacts.readonly'],
    });

    const fetchGoogleContacts = async (token: string | undefined) => {
        if (!token) return;
        setLoadingContacts(true);
        try {
            let allConnections: any[] = [];
            let nextPageToken = '';

            do {
                const queryParams = new URLSearchParams({
                    personFields: 'names,emailAddresses,phoneNumbers,photos',
                    pageSize: '100',
                    ...(nextPageToken ? { pageToken: nextPageToken } : {}),
                });

                const res = await fetch(
                    `https://people.googleapis.com/v1/people/me/connections?${queryParams.toString()}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                const data = await res.json();
                if (data.connections) {
                    allConnections = [...allConnections, ...data.connections];
                }
                nextPageToken = data.nextPageToken;
            } while (nextPageToken);

            const formatted = allConnections.map((c: any) => {
                const phoneNumber = c.phoneNumbers?.[0]?.value || c.emailAddresses?.[0]?.value || '';
                const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
                // Generate unique UPI ID based on phone number
                const vpa = cleanPhone.length >= 10 ? `${cleanPhone.slice(-10)}@smartpay` : '';

                return {
                    id: `google-${c.resourceName}`,
                    name: c.names?.[0]?.displayName || 'Unknown',
                    phoneNumber: phoneNumber,
                    vpa: vpa,
                    avatar: c.photos?.[0]?.url || '',
                    color: '#DB4437',
                    isGoogle: true
                };
            }).filter((c: any) => c.phoneNumber); // Keep if has phone OR email

            setGoogleContacts(formatted);

            // Merge ensuring no duplicates (by ID)
            setContacts(prev => {
                const existingIds = new Set(prev.map(p => p.id));
                const newContacts = formatted.filter(f => !existingIds.has(f.id));
                return [...prev, ...newContacts];
            });

        } catch (error) {
            console.error('Google Contacts Error:', error);
            Alert.alert('Error', 'Failed to fetch Google contacts');
        } finally {
            setLoadingContacts(false);
        }
    };

    useEffect(() => {
        if (response?.type === 'success') {
            const { authentication } = response;
            fetchGoogleContacts(authentication?.accessToken);
        }
    }, [response]);

    // Fetch device contacts on mount
    useEffect(() => {
        if (mode === 'contact') {
            fetchContacts();
        }
    }, [mode]);

    const fetchContacts = async () => {
        setLoadingContacts(true);
        try {
            const { status } = await Contacts.requestPermissionsAsync();
            if (status === 'granted') {
                const { data } = await Contacts.getContactsAsync({
                    fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
                });

                if (data.length > 0) {
                    const formatted = data
                        .filter(c => c.phoneNumbers && c.phoneNumbers.length > 0)
                        .map(c => {
                            const phoneNumber = c.phoneNumbers![0].number || '';
                            const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
                            // Generate unique UPI ID based on phone number
                            const vpa = cleanPhone.length >= 10 ? `${cleanPhone.slice(-10)}@smartpay` : '';

                            return {
                                id: c.id,
                                name: c.name || 'Unknown',
                                phoneNumber: phoneNumber,
                                vpa: vpa,
                                color: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
                            };
                        });
                    setContacts(formatted);
                }
            }
        } catch (error) {
            console.error('Contacts Error:', error);
        } finally {
            setLoadingContacts(false);
        }
    };

    const handleRecipientSelect = (contact: any) => {
        setRecipient(contact);

        // Use generated VPA if available, otherwise fallback to cleaning phone number
        if (contact.vpa) {
            setVpa(contact.vpa);
        } else {
            // Clean phone number for VPA use (remove dashes, spaces, country codes if needed)
            let cleanPhone = contact.phoneNumber.replace(/[^0-9]/g, '');
            if (cleanPhone.length > 10) cleanPhone = cleanPhone.slice(-10); // Take last 10 digits
            setVpa(cleanPhone);
        }

        setStep('amount');
    };

    const handleVpaSubmit = () => {
        if (!vpa || vpa.length < 3) {
            Alert.alert('Invalid ID', 'Please enter a valid UPI ID or Phone Number');
            return;
        }
        // Create a mock recipient object for UI
        setRecipient({
            name: vpa,
            phoneNumber: vpa,
            color: '#6C63FF'
        });
        setStep('amount');
    };

    const handlePaymentClick = () => {
        if (!amount || parseFloat(amount) <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount to pay.');
            return;
        }

        // Navigate to the central payment screen for method selection
        navigation.navigate('RechargePayment', {
            userId,
            amount: parseFloat(amount),
            category: 'Money Transfer',
            serviceProvider: recipient?.name || vpa,
            identifier: vpa || recipient?.phoneNumber,
            details: {
                recipientVpa: vpa,
                note: note,
                senderId
            }
        });
    };

    const handleSyncGoogleContacts = async () => {
        if (!request) {
            Alert.alert('Google Sync', 'Google authentication is not ready. Please try again.');
            return;
        }

        try {
            await promptAsync();
        } catch (error) {
            console.error('Google Auth Error:', error);
            Alert.alert('Error', 'Failed to authenticate with Google. Please try again.');
        }
    };

    const handleBack = () => {
        if (step === 'amount') {
            setStep('recipient');
            setRecipient(null); // Clear selected recipient to show list again clearly if needed
        } else {
            navigation.goBack();
        }
    };

    const renderHeader = () => {
        let title = 'Sending Money';
        if (mode === 'self') title = 'Bank Transfer';
        if (mode === 'upi') title = 'Pay to UPI ID';
        if (mode === 'scan') title = 'Paying to QR';

        return (
            <View style={[styles.header, { backgroundColor: colors.background }]}>
                <TouchableOpacity onPress={handleBack} style={[styles.backButton, { backgroundColor: colors.card }]}>
                    <ArrowLeft color={colors.text} size={24} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>{title}</Text>
                {mode === 'contact' ? (
                    <TouchableOpacity
                        onPress={handleSyncGoogleContacts}
                        disabled={loadingContacts || !request}
                        style={styles.googleSyncButton}
                    >
                        <View style={styles.googleIconContainer}>
                            <User color={loadingContacts ? "#999" : "#DB4437"} size={20} />
                            {googleContacts.length > 0 && (
                                <View style={styles.syncBadge}>
                                    <Text style={styles.syncBadgeText}>{googleContacts.length}</Text>
                                </View>
                            )}
                        </View>
                    </TouchableOpacity>
                ) : (
                    <View style={{ width: 40 }} />
                )}
            </View>
        );
    };



    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: colors.background }]}
        >
            {renderHeader()}

            {step === 'recipient' ? (
                <View style={styles.content}>
                    {(mode === 'upi' || mode === 'self') && (
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: colors.textSecondary }]}>
                                {mode === 'self' ? 'Enter Self Account UPI ID' : 'Enter Recipient UPI ID'}
                            </Text>
                            <View style={[styles.vpaInputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <AtSign size={20} color={colors.textSecondary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.vpaInput, { color: colors.text }]}
                                    placeholder={mode === 'self' ? "myself@bank" : "username@upi"}
                                    placeholderTextColor={colors.textTertiary}
                                    value={vpa}
                                    onChangeText={setVpa}
                                    autoCapitalize="none"
                                />
                            </View>
                            <TouchableOpacity style={styles.continueButton} onPress={handleVpaSubmit}>
                                <Text style={styles.continueButtonText}>Verify & Continue</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    {mode === 'contact' && (
                        <View style={styles.contactsContainer}>
                            <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
                                <Search size={20} color={colors.textSecondary} />
                                <TextInput
                                    style={[styles.searchInput, { color: colors.text }]}
                                    placeholder="Search contacts..."
                                    placeholderTextColor={colors.textTertiary}
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                            </View>

                            {loadingContacts ? (
                                <ActivityIndicator color="#6C63FF" style={{ marginTop: 20 }} />
                            ) : (
                                <FlatList
                                    data={contacts.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))}
                                    keyExtractor={(item) => item.id.toString()}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={[styles.contactItem, { borderBottomColor: colors.divider }]}
                                            onPress={() => handleRecipientSelect(item)}
                                        >
                                            <View style={[styles.contactAvatar, { backgroundColor: item.color || colors.primary }]}>
                                                <Text style={styles.contactInitials}>{item.name[0]}</Text>
                                            </View>
                                            <View style={styles.contactInfo}>
                                                <View style={styles.contactNameRow}>
                                                    <Text style={[styles.contactName, { color: colors.text }]}>{item.name}</Text>
                                                    {item.isGoogle && (
                                                        <View style={styles.googleBadge}>
                                                            <Text style={styles.googleBadgeText}>G</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <Text style={[styles.contactPhone, { color: colors.textSecondary }]}>{item.vpa || item.phoneNumber}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    )}
                                    ListEmptyComponent={
                                        <Text style={styles.emptyText}>No contacts found</Text>
                                    }
                                />
                            )}
                        </View>
                    )}
                </View>
            ) : (
                <>
                    <View style={styles.recipientSection}>
                        <View style={[styles.avatar, { backgroundColor: recipient?.color || colors.primary }]}>
                            <Text style={styles.avatarText}>{recipient?.name?.[0] || 'U'}</Text>
                        </View>
                        <Text style={[styles.recipientName, { color: colors.text }]}>{recipient?.name || vpa}</Text>
                        <Text style={[styles.recipientPhone, { color: colors.textSecondary }]}>{vpa}</Text>
                    </View>

                    <View style={styles.amountSection}>
                        <View style={styles.currencyWrapper}>
                            <Text style={[styles.currencySymbol, { color: colors.text }]}>₹</Text>
                            <TextInput
                                style={[styles.amountInput, { color: colors.text }]}
                                placeholder="0"
                                placeholderTextColor={colors.textTertiary}
                                keyboardType="numeric"
                                value={amount}
                                onChangeText={setAmount}
                                autoFocus
                            />
                        </View>
                        {walletBalance !== null && (
                            <Text style={[styles.balanceText, { color: colors.textSecondary }]}>
                                Available Balance: ₹{walletBalance}
                            </Text>
                        )}
                        <TextInput
                            style={[styles.noteInput, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                            placeholder="Add a note (optional)"
                            placeholderTextColor={colors.textTertiary}
                            value={note}
                            onChangeText={setNote}
                        />
                    </View>

                    <View style={styles.footer}>
                        <View style={styles.securityNote}>
                            <ShieldCheck size={16} color="#4CAF50" />
                            <Text style={styles.securityText}>Secured by SmartPay 128-bit encryption</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.payButton, (!amount || loading) && styles.payButtonDisabled]}
                            onPress={handlePaymentClick}
                            disabled={!amount || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.payButtonText}>Proceed to Pay ₹{amount || '0'}</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </>
            )}


        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        justifyContent: 'space-between',
    },
    backButton: {
        padding: 8,
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
    },
    googleSyncButton: {
        padding: 8,
        position: 'relative',
    },
    googleIconContainer: {
        position: 'relative',
        width: 28,
        height: 28,
        justifyContent: 'center',
        alignItems: 'center',
    },
    syncBadge: {
        position: 'absolute',
        top: -4,
        right: -8,
        backgroundColor: '#34A853',
        borderRadius: 10,
        minWidth: 18,
        height: 18,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    syncBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    headerTitle: {
        color: '#333',
        fontSize: 18,
        fontWeight: '600',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    inputContainer: {
        marginBottom: 20,
    },
    label: {
        color: '#666',
        marginBottom: 10,
        fontSize: 14,
    },
    vpaInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    inputIcon: {
        marginRight: 10,
    },
    vpaInput: {
        flex: 1,
        color: '#333',
        height: 50,
        fontSize: 16,
    },
    continueButton: {
        backgroundColor: '#6C63FF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    continueButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    contactsContainer: {
        flex: 1,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    searchInput: {
        flex: 1,
        color: '#333',
        height: 50,
        marginLeft: 10,
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    contactAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    contactInitials: {
        color: '#fff',
        fontWeight: 'bold',
    },
    contactInfo: {
        flex: 1,
    },
    contactNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    contactName: {
        color: '#333',
        fontWeight: '600',
        fontSize: 16,
    },
    googleBadge: {
        backgroundColor: '#DB4437',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 2,
    },
    googleBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },
    contactPhone: {
        color: '#666',
        fontSize: 14,
    },
    emptyText: {
        color: '#999',
        textAlign: 'center',
        marginTop: 20,
    },
    recipientSection: {
        alignItems: 'center',
        marginTop: 20,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarText: {
        color: '#fff',
        fontSize: 32,
        fontWeight: 'bold',
    },
    recipientName: {
        color: '#333',
        fontSize: 24,
        fontWeight: 'bold',
    },
    recipientPhone: {
        color: '#666',
        fontSize: 14,
        marginTop: 4,
    },
    amountSection: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    currencyWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    currencySymbol: {
        color: '#333',
        fontSize: 48,
        fontWeight: 'bold',
        marginRight: 10,
    },
    amountInput: {
        color: '#333',
        fontSize: 64,
        fontWeight: 'bold',
        textAlign: 'center',
        minWidth: 100,
    },
    noteInput: {
        backgroundColor: '#F5F5F5',
        borderRadius: 16,
        paddingHorizontal: 20,
        height: 56,
        color: '#333',
        fontSize: 16,
        width: '100%',
        textAlign: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    balanceText: {
        fontSize: 14,
        marginTop: 10,
        fontWeight: '500',
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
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
    payButton: {
        backgroundColor: '#2962FF',
        height: 64,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#2962FF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    payButtonDisabled: {
        backgroundColor: '#E0E0E0',
        shadowOpacity: 0,
    },
    payButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    successContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    successTitle: {
        color: '#333',
        fontSize: 28,
        fontWeight: 'bold',
        marginTop: 30,
        textAlign: 'center',
    },
    successAmount: {
        color: '#333',
        fontSize: 48,
        fontWeight: 'bold',
        marginTop: 20,
    },
    successTo: {
        color: '#666',
        fontSize: 18,
        marginTop: 10,
    },
    transactionId: {
        color: '#999',
        fontSize: 12,
        marginTop: 40,
    }
});
