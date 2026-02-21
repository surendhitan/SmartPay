import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    TextInput,
    Alert,
    RefreshControl,
} from 'react-native';
import {
    ArrowLeft,
    Settings,
    DollarSign,
    Percent,
    Clock,
    Bell,
    Shield,
    Zap,
    Save,
    RefreshCw
} from 'lucide-react-native';
import { API_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';

interface AdminSystemConfigurationScreenProps {
    navigation: any;
    route: any;
}

export default function AdminSystemConfigurationScreen({ navigation, route }: AdminSystemConfigurationScreenProps) {
    const admin = route.params?.user || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [saving, setSaving] = useState(false);

    // App Settings
    const [appName, setAppName] = useState('SmartPay');
    const [appVersion, setAppVersion] = useState('1.0.0');
    const [maintenanceMode, setMaintenanceMode] = useState(false);

    // Transaction Settings
    const [minTransactionAmount, setMinTransactionAmount] = useState('10');
    const [maxTransactionAmount, setMaxTransactionAmount] = useState('100000');
    const [transactionFeePercent, setTransactionFeePercent] = useState('1.5');
    const [dailyTransactionLimit, setDailyTransactionLimit] = useState('500000');

    // User Settings
    const [allowUserRegistration, setAllowUserRegistration] = useState(true);
    const [emailVerificationRequired, setEmailVerificationRequired] = useState(false);
    const [minPasswordLength, setMinPasswordLength] = useState('6');

    // Notification Settings
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [smsNotifications, setSmsNotifications] = useState(false);
    const [pushNotifications, setPushNotifications] = useState(true);

    // System Settings
    const [sessionTimeout, setSessionTimeout] = useState('30');
    const [maxLoginAttempts, setMaxLoginAttempts] = useState('5');
    const [autoBackup, setAutoBackup] = useState(true);

    useEffect(() => {
        loadConfiguration();
    }, []);

    const loadConfiguration = async () => {
        try {
            console.log('ðŸ”— Loading system configuration from:', `${API_URL}/admin/system-config`);

            const response = await fetch(`${API_URL}/admin/system-config`);
            const data = await response.json();

            console.log('âš™ï¸ Configuration response:', data);

            if (data.success) {
                const config = data.config;

                // App Settings
                setAppName(config.appName || 'SmartPay');
                setAppVersion(config.appVersion || '1.0.0');
                setMaintenanceMode(config.maintenanceMode || false);

                // Transaction Settings
                setMinTransactionAmount(config.minTransactionAmount?.toString() || '10');
                setMaxTransactionAmount(config.maxTransactionAmount?.toString() || '100000');
                setTransactionFeePercent(config.transactionFeePercent?.toString() || '1.5');
                setDailyTransactionLimit(config.dailyTransactionLimit?.toString() || '500000');

                // User Settings
                setAllowUserRegistration(config.allowUserRegistration !== false);
                setEmailVerificationRequired(config.emailVerificationRequired || false);
                setMinPasswordLength(config.minPasswordLength?.toString() || '6');

                // Notification Settings
                setEmailNotifications(config.emailNotifications !== false);
                setSmsNotifications(config.smsNotifications || false);
                setPushNotifications(config.pushNotifications !== false);

                // System Settings
                setSessionTimeout(config.sessionTimeout?.toString() || '30');
                setMaxLoginAttempts(config.maxLoginAttempts?.toString() || '5');
                setAutoBackup(config.autoBackup !== false);
            }
        } catch (error) {
            console.error('âŒ Error loading configuration:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadConfiguration();
    };

    const handleSaveConfiguration = async () => {
        setSaving(true);
        try {
            console.log('ðŸ’¾ Saving system configuration...');

            const config = {
                appName,
                appVersion,
                maintenanceMode,
                minTransactionAmount: parseFloat(minTransactionAmount),
                maxTransactionAmount: parseFloat(maxTransactionAmount),
                transactionFeePercent: parseFloat(transactionFeePercent),
                dailyTransactionLimit: parseFloat(dailyTransactionLimit),
                allowUserRegistration,
                emailVerificationRequired,
                minPasswordLength: parseInt(minPasswordLength),
                emailNotifications,
                smsNotifications,
                pushNotifications,
                sessionTimeout: parseInt(sessionTimeout),
                maxLoginAttempts: parseInt(maxLoginAttempts),
                autoBackup
            };

            const response = await fetch(`${API_URL}/admin/system-config`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            const data = await response.json();

            if (data.success) {
                Alert.alert('Success', 'System configuration saved successfully!');
            } else {
                Alert.alert('Error', data.message || 'Failed to save configuration');
            }
        } catch (error) {
            console.error('âŒ Error saving configuration:', error);
            Alert.alert('Error', 'Failed to save configuration. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const ConfigToggle = ({ icon: Icon, title, description, value, onValueChange, iconColor = '#6C63FF' }: any) => (
        <View style={styles.configItem}>
            <View style={[styles.configIcon, { backgroundColor: `${iconColor}20` }]}>
                <Icon size={20} color={iconColor} />
            </View>
            <View style={styles.configContent}>
                <TranslatedText text={title} style={styles.configTitle} />
                <TranslatedText text={description} style={styles.configDescription} />
            </View>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#3A3A3A', true: '#6C63FF80' }}
                thumbColor={value ? '#6C63FF' : '#888'}
            />
        </View>
    );

    const ConfigInput = ({ icon: Icon, title, value, onChangeText, placeholder, keyboardType = 'default', iconColor = '#6C63FF', prefix = '' }: any) => (
        <View style={styles.configInputItem}>
            <View style={[styles.configIcon, { backgroundColor: `${iconColor}20` }]}>
                <Icon size={20} color={iconColor} />
            </View>
            <View style={styles.configInputContent}>
                <TranslatedText text={title} style={styles.configTitle} />
                <View style={styles.inputWrapper}>
                    {prefix && <Text style={styles.inputPrefix}>{prefix}</Text>}
                    <TextInput
                        style={styles.input}
                        value={value}
                        onChangeText={onChangeText}
                        placeholder={placeholder}
                        placeholderTextColor="#666"
                        keyboardType={keyboardType}
                    />
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <TranslatedText text="System Configuration" style={styles.headerTitle} />
                <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
                    <RefreshCw size={20} color="#6C63FF" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {/* App Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Settings size={20} color="#888" />
                        <TranslatedText text="App Settings" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.settingsGroup}>
                        <ConfigInput
                            icon={Settings}
                            title="App Name"
                            value={appName}
                            onChangeText={setAppName}
                            placeholder="SmartPay"
                            iconColor="#6C63FF"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={Settings}
                            title="App Version"
                            value={appVersion}
                            onChangeText={setAppVersion}
                            placeholder="1.0.0"
                            iconColor="#6C63FF"
                        />
                        <View style={styles.divider} />
                        <ConfigToggle
                            icon={Shield}
                            title="Maintenance Mode"
                            description="Disable app for maintenance"
                            value={maintenanceMode}
                            onValueChange={setMaintenanceMode}
                            iconColor="#E74C3C"
                        />
                    </View>
                </View>

                {/* Transaction Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <DollarSign size={20} color="#888" />
                        <TranslatedText text="Transaction Settings" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.settingsGroup}>
                        <ConfigInput
                            icon={DollarSign}
                            title="Min Transaction Amount"
                            value={minTransactionAmount}
                            onChangeText={setMinTransactionAmount}
                            placeholder="10"
                            keyboardType="numeric"
                            iconColor="#2ECC71"
                            prefix="â‚¹"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={DollarSign}
                            title="Max Transaction Amount"
                            value={maxTransactionAmount}
                            onChangeText={setMaxTransactionAmount}
                            placeholder="100000"
                            keyboardType="numeric"
                            iconColor="#2ECC71"
                            prefix="â‚¹"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={Percent}
                            title="Transaction Fee"
                            value={transactionFeePercent}
                            onChangeText={setTransactionFeePercent}
                            placeholder="1.5"
                            keyboardType="numeric"
                            iconColor="#F39C12"
                            prefix="%"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={DollarSign}
                            title="Daily Transaction Limit"
                            value={dailyTransactionLimit}
                            onChangeText={setDailyTransactionLimit}
                            placeholder="500000"
                            keyboardType="numeric"
                            iconColor="#E74C3C"
                            prefix="â‚¹"
                        />
                    </View>
                </View>

                {/* User Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Shield size={20} color="#888" />
                        <TranslatedText text="User Settings" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.settingsGroup}>
                        <ConfigToggle
                            icon={Shield}
                            title="Allow User Registration"
                            description="Enable new user signups"
                            value={allowUserRegistration}
                            onValueChange={setAllowUserRegistration}
                            iconColor="#6C63FF"
                        />
                        <View style={styles.divider} />
                        <ConfigToggle
                            icon={Shield}
                            title="Email Verification Required"
                            description="Require email verification for new users"
                            value={emailVerificationRequired}
                            onValueChange={setEmailVerificationRequired}
                            iconColor="#3498DB"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={Shield}
                            title="Min Password Length"
                            value={minPasswordLength}
                            onChangeText={setMinPasswordLength}
                            placeholder="6"
                            keyboardType="numeric"
                            iconColor="#9B59B6"
                        />
                    </View>
                </View>

                {/* Notification Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Bell size={20} color="#888" />
                        <TranslatedText text="Notification Settings" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.settingsGroup}>
                        <ConfigToggle
                            icon={Bell}
                            title="Email Notifications"
                            description="Send notifications via email"
                            value={emailNotifications}
                            onValueChange={setEmailNotifications}
                            iconColor="#3498DB"
                        />
                        <View style={styles.divider} />
                        <ConfigToggle
                            icon={Bell}
                            title="SMS Notifications"
                            description="Send notifications via SMS"
                            value={smsNotifications}
                            onValueChange={setSmsNotifications}
                            iconColor="#2ECC71"
                        />
                        <View style={styles.divider} />
                        <ConfigToggle
                            icon={Bell}
                            title="Push Notifications"
                            description="Send push notifications"
                            value={pushNotifications}
                            onValueChange={setPushNotifications}
                            iconColor="#F39C12"
                        />
                    </View>
                </View>

                {/* System Settings */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Zap size={20} color="#888" />
                        <TranslatedText text="System Settings" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.settingsGroup}>
                        <ConfigInput
                            icon={Clock}
                            title="Session Timeout"
                            value={sessionTimeout}
                            onChangeText={setSessionTimeout}
                            placeholder="30"
                            keyboardType="numeric"
                            iconColor="#E74C3C"
                            prefix="min"
                        />
                        <View style={styles.divider} />
                        <ConfigInput
                            icon={Shield}
                            title="Max Login Attempts"
                            value={maxLoginAttempts}
                            onChangeText={setMaxLoginAttempts}
                            placeholder="5"
                            keyboardType="numeric"
                            iconColor="#E74C3C"
                        />
                        <View style={styles.divider} />
                        <ConfigToggle
                            icon={Zap}
                            title="Auto Backup"
                            description="Automatically backup database daily"
                            value={autoBackup}
                            onValueChange={setAutoBackup}
                            iconColor="#2ECC71"
                        />
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                    onPress={handleSaveConfiguration}
                    disabled={saving}
                >
                    <Save size={20} color="#fff" />
                    <TranslatedText text={saving ? 'Saving...' : 'Save Configuration'} style={styles.saveButtonText} />
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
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
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    refreshButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888',
    },
    settingsGroup: {
        backgroundColor: '#1E1E1E',
        marginHorizontal: 20,
        borderRadius: 16,
        overflow: 'hidden',
    },
    configItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    configInputItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    configIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    configContent: {
        flex: 1,
        marginLeft: 12,
    },
    configInputContent: {
        flex: 1,
        marginLeft: 12,
    },
    configTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    configDescription: {
        fontSize: 12,
        color: '#888',
        lineHeight: 16,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 8,
        paddingHorizontal: 12,
        height: 40,
        marginTop: 8,
    },
    inputPrefix: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6C63FF',
        marginRight: 8,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: '#fff',
    },
    divider: {
        height: 1,
        backgroundColor: '#2A2A2A',
        marginLeft: 68,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
        marginTop: 10,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
});
