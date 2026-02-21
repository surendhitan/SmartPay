import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import {
    User,
    Bell,
    Lock,
    CreditCard,
    HelpCircle,
    Info,
    LogOut,
    ChevronRight,
    Shield,
    Moon,
    Wallet,
    ArrowUpRight,
    ArrowDownLeft,
    Gift,
    Globe,
} from 'lucide-react-native';
import { API_URL } from '../config';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { TranslatedText } from '../components/TranslatedText';

interface SettingsScreenProps {
    navigation: any;
    route: any;
}

export default function SettingsScreen({ navigation, route }: SettingsScreenProps) {
    const { colors, isDark } = useTheme();
    const [user, setUser] = useState(route.params?.user || {});
    const [refreshing, setRefreshing] = useState(false);
    const userId = route.params?.userId || user?.id;
    const { language } = useLanguage();

    useFocusEffect(
        useCallback(() => {
            if (userId) {
                fetchUserData();
            }
        }, [userId])
    );

    const fetchUserData = async () => {
        try {
            const response = await fetch(`${API_URL}/user/profile/${userId}`);
            const data = await response.json();
            if (data.success) {
                setUser(data.user);
            }
        } catch (error) {
            console.error('Error fetching user data:', error);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchUserData();
        setRefreshing(false);
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: () => {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    },
                },
            ]
        );
    };

    // ... existing code ...

    const getLanguageName = (code: string) => {
        const languages: Record<string, string> = {
            'en': 'English',
            'hi': 'Hindi',
            'kn': 'Kannada',
            'ta': 'Tamil',
            'te': 'Telugu',
            'ml': 'Malayalam',
            'mr': 'Marathi',
            'gu': 'Gujarati',
            'bn': 'Bengali',
            'pa': 'Punjabi'
        };
        return languages[code] || 'English';
    };

    const SettingItem = ({ icon: Icon, title, subtitle, onPress, danger = false }: any) => (
        <TouchableOpacity style={[styles.settingItem, { borderBottomColor: colors.border }]} onPress={onPress}>
            <View style={[styles.iconContainer, danger && { backgroundColor: '#E74C3C20' }]}>
                <Icon size={20} color={danger ? '#E74C3C' : colors.primary} />
            </View>
            <View style={styles.settingContent}>
                <TranslatedText text={title} style={[styles.settingTitle, { color: danger ? '#E74C3C' : colors.text }]} />
                {subtitle && <TranslatedText text={subtitle} style={[styles.settingSubtitle, { color: colors.textSecondary }]} />}
            </View>
            <ChevronRight size={20} color={colors.textTertiary} />
        </TouchableOpacity>
    );

    // ... code ...

    <SettingItem
        icon={Globe}
        title="Language"
        subtitle={getLanguageName(language)}
        onPress={() => navigation.navigate('LanguageSettings')}
    />

    const QuickActionCard = ({ icon: Icon, title, color, onPress }: any) => (
        <TouchableOpacity style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={onPress}>
            <View style={[styles.quickActionIcon, { backgroundColor: `${color}20` }]}>
                <Icon size={24} color={color} />
            </View>
            <TranslatedText text={title} style={[styles.quickActionText, { color: colors.text }]} />
        </TouchableOpacity>
    );

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[colors.primary]} />
            }
        >
            <StatusBar style={isDark ? "light" : "dark"} backgroundColor={colors.background} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card }]}>
                <View>
                    <TranslatedText text="Welcome back," style={[styles.greeting, { color: colors.textSecondary }]} />
                    <Text style={[styles.headerTitle, { color: colors.text }]}>{user?.fullName || user?.name || 'User'}</Text>
                </View>
                <TouchableOpacity
                    style={styles.headerIcon}
                    onPress={() => navigation.navigate('AdminPersonalInfo', { user })}
                >
                    <User size={24} color="#6C63FF" />
                </TouchableOpacity>
            </View>


            {/* Quick Actions */}
            <View style={styles.section}>
                <TranslatedText text="Quick Actions" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={styles.quickActionsGrid}>
                    <QuickActionCard
                        icon={ArrowUpRight}
                        title="Send Money"
                        color="#6C63FF"
                        onPress={() => navigation.navigate('Payment', { userId, user })}
                    />
                    <QuickActionCard
                        icon={ArrowDownLeft}
                        title="Add Money"
                        color="#4CAF50"
                        onPress={() => navigation.navigate('LoadMoney', { userId, currentBalance: user?.balance || '0.00' })}
                    />
                    <QuickActionCard
                        icon={CreditCard}
                        title="Pay Bills"
                        color="#FF9800"
                        onPress={() => navigation.navigate('BillPayment', { userId, user })}
                    />
                    <QuickActionCard
                        icon={Gift}
                        title="Rewards"
                        color="#E91E63"
                        onPress={() => navigation.navigate('Rewards', { userId, user })}
                    />
                </View>
            </View>

            {/* Account Settings */}
            <View style={styles.section}>
                <TranslatedText text="Account" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <SettingItem
                        icon={User}
                        title="Personal Information"
                        subtitle="View and update your details"
                        onPress={() => navigation.navigate('AdminPersonalInfo', { user })}
                    />
                    <SettingItem
                        icon={Wallet}
                        title="Secure Wallet"
                        subtitle="View secure balance & funds"
                        onPress={() => navigation.navigate('WalletBalance', { userId, user })}
                    />
                    <SettingItem
                        icon={Lock}
                        title="Change Password"
                        subtitle="Update your password"
                        onPress={() => navigation.navigate('UserChangePassword', { user })}
                    />
                    <SettingItem
                        icon={Wallet}
                        title="Transactions"
                        subtitle="View transaction history"
                        onPress={() => navigation.navigate('Transactions', { userId, user })}
                    />
                </View>
            </View>

            {/* Preferences */}
            <View style={styles.section}>
                <TranslatedText text="Preferences" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <SettingItem
                        icon={Bell}
                        title="Notifications"
                        subtitle="Manage notifications"
                        onPress={() => navigation.navigate('NotificationSettings', { user })}
                    />
                    <SettingItem
                        icon={Lock}
                        title="Generate TPIN"
                        subtitle="Set transaction PIN for payments"
                        onPress={() => navigation.navigate('GenerateTPIN', { userId })}
                    />
                    <SettingItem
                        icon={Moon}
                        title="Choose your Theme"
                        subtitle="Manage app appearance"
                        onPress={() => navigation.navigate('DarkModeSettings')}
                    />
                    <SettingItem
                        icon={Globe}
                        title="Language"
                        subtitle="English"
                        onPress={() => navigation.navigate('LanguageSettings')}
                    />
                    <SettingItem
                        icon={Shield}
                        title="Privacy & Security"
                        subtitle="Control your privacy"
                        onPress={() => navigation.navigate('PrivacySecuritySettings')}
                    />
                </View>
            </View>

            {/* Support */}
            <View style={styles.section}>
                <TranslatedText text="Support" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <SettingItem
                        icon={HelpCircle}
                        title="Help Center"
                        subtitle="Get help & support"
                        onPress={() => navigation.navigate('UserHelpCenter', { user })}
                    />
                    <SettingItem
                        icon={Info}
                        title="About SmartPay"
                        subtitle="Version 1.0.0"
                        onPress={() => navigation.navigate('AboutSmartPay')}
                    />
                </View>
            </View>

            {/* Logout */}
            <View style={styles.section}>
                <View style={[styles.settingsGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <SettingItem
                        icon={LogOut}
                        title="Logout"
                        onPress={handleLogout}
                        danger
                    />
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#FFFFFF',
    },
    greeting: {
        fontSize: 14,
        color: '#666',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 4,
    },
    headerIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
    },

    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    quickActionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 20,
        gap: 12,
    },
    quickActionCard: {
        width: '48%',
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    quickActionIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    quickActionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        textAlign: 'center',
    },
    settingsGroup: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 20,
        borderRadius: 16,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F0F0F0',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingContent: {
        flex: 1,
        marginLeft: 12,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    settingSubtitle: {
        fontSize: 12,
        color: '#999',
        marginTop: 4,
    },
});
