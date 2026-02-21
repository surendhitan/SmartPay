import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
} from 'react-native';
import {
    User,
    Bell,
    Lock,
    Shield,
    HelpCircle,
    Info,
    LogOut,
    ChevronRight,
    Settings as SettingsIcon,
    Database,
    FileText,
    Moon,
    Globe,
} from 'lucide-react-native';

import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { TranslatedText } from '../components/TranslatedText';

interface AdminSettingsScreenProps {
    navigation: any;
    route: any;
}

export default function AdminSettingsScreen({ navigation, route }: AdminSettingsScreenProps) {
    const { colors, isDark } = useTheme();
    const admin = route.params?.user || {};
    const { language } = useLanguage();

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
                            routes: [{ name: 'Onboarding' }],
                        });
                    },
                },
            ]
        );
    };

    const SettingItem = ({ icon: Icon, title, subtitle, onPress, danger = false }: any) => (
        <TouchableOpacity style={styles.settingItem} onPress={onPress}>
            <View style={[styles.iconContainer, danger && { backgroundColor: '#E74C3C20' }, { backgroundColor: danger ? '#E74C3C20' : colors.primary + '20' }]}>
                <Icon size={20} color={danger ? '#E74C3C' : colors.primary} />
            </View>
            <View style={styles.settingContent}>
                <TranslatedText text={title} style={[styles.settingTitle, danger && { color: '#E74C3C' }, { color: danger ? '#E74C3C' : colors.text }]} />
                {subtitle && <TranslatedText text={subtitle} style={[styles.settingSubtitle, { color: colors.textSecondary }]} />}
            </View>
            <ChevronRight size={20} color="#888" />
        </TouchableOpacity>
    );

    return (
        <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <View style={styles.header}>
                <TranslatedText text="Admin Settings" style={[styles.headerTitle, { color: colors.text }]} />
            </View>

            {/* Profile Card */}
            <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>A</Text>
                </View>
                <View style={styles.profileInfo}>
                    <Text style={[styles.profileName, { color: colors.text }]}>{admin?.fullName || admin?.name || 'Admin User'}</Text>
                    <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>{admin?.email || 'admin@smartpay.com'}</Text>
                    <View style={styles.roleBadge}>
                        <Shield size={12} color="#E74C3C" />
                        <TranslatedText text="Administrator" style={styles.roleText} />
                    </View>
                </View>
                <TouchableOpacity style={styles.editButton}>
                    <TranslatedText text="Edit" style={styles.editButtonText} />
                </TouchableOpacity>
            </View>

            {/* Account Settings */}
            <View style={styles.section}>
                <TranslatedText text="Account" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card }]}>
                    <SettingItem
                        icon={User}
                        title="Personal Information"
                        subtitle="Update your details"
                        onPress={() => navigation.navigate('AdminPersonalInfo', { user: admin })}
                    />
                    <SettingItem
                        icon={Lock}
                        title="Change Password"
                        subtitle="Update your password"
                        onPress={() => navigation.navigate('AdminChangePassword', { user: admin })}
                    />
                    <SettingItem
                        icon={Shield}
                        title="Security Settings"
                        subtitle="Two-factor authentication"
                        onPress={() => navigation.navigate('AdminSecuritySettings', { user: admin })}
                    />
                </View>
            </View>

            {/* System Settings */}
            <View style={styles.section}>
                <TranslatedText text="System" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card }]}>
                    <SettingItem
                        icon={Database}
                        title="Database Management"
                        subtitle="View & manage database"
                        onPress={() => navigation.navigate('AdminDatabaseManagement', { user: admin })}
                    />
                    <SettingItem
                        icon={FileText}
                        title="Reports & Analytics"
                        subtitle="Generate reports"
                        onPress={() => navigation.navigate('AdminReportsAnalytics', { user: admin })}
                    />
                    <SettingItem
                        icon={SettingsIcon}
                        title="System Configuration"
                        subtitle="App & system settings"
                        onPress={() => navigation.navigate('AdminSystemConfiguration', { user: admin })}
                    />
                </View>
            </View>

            {/* Preferences */}
            <View style={styles.section}>
                <TranslatedText text="Preferences" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card }]}>
                    <SettingItem
                        icon={Bell}
                        title="Notifications"
                        subtitle="Manage admin notifications"
                        onPress={() => navigation.navigate('NotificationSettings', { user: admin })}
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
                        subtitle={getLanguageName(language)}
                        onPress={() => navigation.navigate('LanguageSettings')}
                    />
                </View>
            </View>

            {/* Support */}
            <View style={styles.section}>
                <TranslatedText text="Support" style={[styles.sectionTitle, { color: colors.textSecondary }]} />
                <View style={[styles.settingsGroup, { backgroundColor: colors.card }]}>
                    <SettingItem
                        icon={HelpCircle}
                        title="Help Center"
                        subtitle="Manage FAQs & Support"
                        onPress={() => navigation.navigate('AdminHelpCenter', { user: admin })}
                    />
                    <SettingItem
                        icon={Info}
                        title="About SmartPay"
                        subtitle="Version 1.0.0"
                        onPress={() => navigation.navigate('AdminAbout')}
                    />
                </View>
            </View>

            {/* Logout */}
            <View style={styles.section}>
                <View style={[styles.settingsGroup, { backgroundColor: colors.card }]}>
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
        backgroundColor: '#121212',
    },
    header: {
        padding: 20,
        paddingTop: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        margin: 20,
        marginTop: 10,
        padding: 20,
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E74C3C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileInfo: {
        flex: 1,
        marginLeft: 16,
    },
    profileName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileEmail: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 8,
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 4,
        backgroundColor: '#E74C3C20',
        borderRadius: 8,
    },
    roleText: {
        fontSize: 11,
        color: '#E74C3C',
        fontWeight: '600',
    },
    editButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#6C63FF20',
    },
    editButtonText: {
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: '600',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    settingsGroup: {
        backgroundColor: '#1E1E1E',
        marginHorizontal: 20,
        borderRadius: 16,
        overflow: 'hidden',
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A2A',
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
        color: '#fff',
    },
    settingSubtitle: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
});
