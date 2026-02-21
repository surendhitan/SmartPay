import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
    Modal,
    TextInput,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import {
    ArrowLeft,
    Shield,
    Smartphone,
    Lock,
    Eye,
    Bell,
    Clock,
    MapPin,
    Activity,
    CheckCircle,
    X,
    Fingerprint
} from 'lucide-react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { API_URL } from '../config';

interface AdminSecuritySettingsScreenProps {
    navigation: any;
    route: any;
}

export default function AdminSecuritySettingsScreen({ navigation, route }: AdminSecuritySettingsScreenProps) {
    const admin = route.params?.user || {};

    // Security Settings State
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
    const [loginNotifications, setLoginNotifications] = useState(true);
    const [sessionTimeout, setSessionTimeout] = useState(true);
    const [ipWhitelist, setIpWhitelist] = useState(false);
    const [activityLogging, setActivityLogging] = useState(true);
    const [loading, setLoading] = useState(false);

    // Auth State
    const [isPasswordModalVisible, setIsPasswordModalVisible] = useState(false);
    const [passwordInput, setPasswordInput] = useState('');
    const [verifyingPassword, setVerifyingPassword] = useState(false);
    const [pendingAction, setPendingAction] = useState<{ type: string, value: boolean } | null>(null);

    // Load security settings
    useEffect(() => {
        loadSecuritySettings();
    }, []);

    const loadSecuritySettings = async () => {
        if (!admin?.id) return;

        try {
            console.log('ðŸ”— Loading security settings for admin:', admin.id);

            const response = await fetch(`${API_URL}/admin/security-settings/${admin.id}`);
            const data = await response.json();

            if (data.success && data.settings) {
                setTwoFactorEnabled(data.settings.twoFactorEnabled || false);
                setLoginNotifications(data.settings.loginNotifications !== false);
                setSessionTimeout(data.settings.sessionTimeout !== false);
                setIpWhitelist(data.settings.ipWhitelist || false);
                setActivityLogging(data.settings.activityLogging !== false);
            }
        } catch (error) {
            console.error('âŒ Error loading security settings:', error);
        }
    };

    const authenticateWithBiometrics = async () => {
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();

            if (!hasHardware || !isEnrolled) {
                // Fallback to password directly if no biometrics
                setIsPasswordModalVisible(true);
                return;
            }

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Verify your identity',
                fallbackLabel: 'Use Password',
                cancelLabel: 'Cancel',
                disableDeviceFallback: false,
            });

            if (result.success) {
                executePendingAction();
            } else if (result.error === 'user_cancel' || result.error === 'system_cancel') {
                // Do nothing on cancel
                setPendingAction(null);
            } else {
                // Fallback to password on failure
                setIsPasswordModalVisible(true);
            }
        } catch (error) {
            console.error('Biometric auth error:', error);
            setIsPasswordModalVisible(true);
        }
    };

    const verifyPassword = async () => {
        if (!passwordInput.trim()) return;

        setVerifyingPassword(true);
        try {
            const response = await fetch(`${API_URL}/admin/verify-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    adminId: admin.id,
                    password: passwordInput
                })
            });

            const data = await response.json();

            if (data.success) {
                setIsPasswordModalVisible(false);
                setPasswordInput('');
                executePendingAction();
            } else {
                Alert.alert('Authentication Failed', 'Incorrect password');
            }
        } catch (error) {
            Alert.alert('Error', 'Failed to verify password');
        } finally {
            setVerifyingPassword(false);
        }
    };

    const executePendingAction = () => {
        if (!pendingAction) return;

        if (pendingAction.type === 'twoFactorEnabled') {
            setTwoFactorEnabled(pendingAction.value);
            updateSecuritySetting('twoFactorEnabled', pendingAction.value);
            Alert.alert(
                'Success',
                `Two-Factor Authentication has been ${pendingAction.value ? 'ENABLED' : 'DISABLED'}`
            );
        }

        setPendingAction(null);
    };

    const initiateAuth = (actionType: string, value: boolean) => {
        setPendingAction({ type: actionType, value });
        authenticateWithBiometrics();
    };

    const revertSetting = (setting: string, value: boolean) => {
        switch (setting) {
            case 'twoFactorEnabled':
                setTwoFactorEnabled(value);
                break;
            case 'loginNotifications':
                setLoginNotifications(value);
                break;
            case 'sessionTimeout':
                setSessionTimeout(value);
                break;
            case 'ipWhitelist':
                setIpWhitelist(value);
                break;
            case 'activityLogging':
                setActivityLogging(value);
                break;
        }
    };

    const updateSecuritySetting = async (setting: string, value: boolean) => {
        setLoading(true);
        try {
            console.log(`ðŸ”’ Updating ${setting} to:`, value);

            const response = await fetch(`${API_URL}/admin/security-settings/${admin.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    setting,
                    value
                })
            });

            const data = await response.json();

            if (data.success) {
                console.log('âœ… Security setting updated');
            } else {
                Alert.alert('Error', data.message || 'Failed to update setting');
                revertSetting(setting, !value);
            }
        } catch (error) {
            console.error('âŒ Error updating security setting:', error);
            Alert.alert('Error', 'Failed to update setting. Please try again.');
            revertSetting(setting, !value);
        } finally {
            setLoading(false);
        }
    };

    const handleTwoFactorToggle = (value: boolean) => {
        // Intercept toggle
        if (value) {
            // Enabling 2FA
            Alert.alert(
                'Enable 2FA',
                'To enable Two-Factor Authentication, you must verify your identity.',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Verify & Enable', onPress: () => initiateAuth('twoFactorEnabled', true) }
                ]
            );
        } else {
            // Disabling 2FA
            Alert.alert(
                'Disable 2FA',
                'Disabling Two-Factor Authentication lowers your security. Are you sure?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Verify & Disable', style: 'destructive', onPress: () => initiateAuth('twoFactorEnabled', false) }
                ]
            );
        }
    };

    const viewLoginHistory = () => {
        Alert.alert(
            'Login History',
            'This feature will show your recent login attempts, including date, time, location, and device information.',
            [{ text: 'OK' }]
        );
    };

    const viewActiveSessions = () => {
        Alert.alert(
            'Active Sessions',
            'This feature will show all devices currently logged into your account. You can remotely log out any device.',
            [{ text: 'OK' }]
        );
    };

    const SecurityToggle = ({
        icon: Icon,
        title,
        description,
        value,
        onValueChange,
        iconColor = '#6C63FF'
    }: any) => (
        <View style={styles.settingItem}>
            <View style={[styles.iconContainer, { backgroundColor: `${iconColor}20` }]}>
                <Icon size={20} color={iconColor} />
            </View>
            <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{title}</Text>
                <Text style={styles.settingDescription}>{description}</Text>
            </View>
            <Switch
                value={value}
                onValueChange={onValueChange}
                trackColor={{ false: '#3A3A3A', true: '#6C63FF80' }}
                thumbColor={value ? '#6C63FF' : '#888'}
                disabled={loading}
            />
        </View>
    );

    const SecurityAction = ({ icon: Icon, title, description, onPress, iconColor = '#6C63FF' }: any) => (
        <TouchableOpacity style={styles.actionItem} onPress={onPress}>
            <View style={[styles.iconContainer, { backgroundColor: `${iconColor}20` }]}>
                <Icon size={20} color={iconColor} />
            </View>
            <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{title}</Text>
                <Text style={styles.settingDescription}>{description}</Text>
            </View>
            <ArrowLeft size={20} color="#888" style={{ transform: [{ rotate: '180deg' }] }} />
        </TouchableOpacity>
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
                <Text style={styles.headerTitle}>Security Settings</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Security Status */}
                <View style={[styles.statusCard, twoFactorEnabled && styles.statusCardSecure]}>
                    <View style={[styles.statusIconContainer, twoFactorEnabled && styles.statusIconContainerSecure]}>
                        <Shield size={32} color={twoFactorEnabled ? '#2ECC71' : '#F39C12'} />
                    </View>
                    <Text style={styles.statusTitle}>Account Security</Text>
                    <Text style={styles.statusSubtitle}>
                        {twoFactorEnabled ? 'Highly Secured' : 'Standard Security'}
                    </Text>
                    <View style={[styles.statusBadge, twoFactorEnabled && styles.statusBadgeSecure]}>
                        <CheckCircle size={16} color={twoFactorEnabled ? '#2ECC71' : '#F39C12'} />
                        <Text style={[styles.statusBadgeText, twoFactorEnabled && styles.statusBadgeTextSecure]}>
                            {twoFactorEnabled ? '2FA Enabled' : 'Basic Protection'}
                        </Text>
                    </View>
                </View>

                {/* Authentication */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Authentication</Text>
                    <View style={styles.settingsGroup}>
                        <SecurityToggle
                            icon={Smartphone}
                            title="Two-Factor Authentication"
                            description="Use FaceID, Fingerprint, or Password"
                            value={twoFactorEnabled}
                            onValueChange={handleTwoFactorToggle}
                            iconColor="#6C63FF"
                        />
                    </View>
                </View>

                {/* Notifications */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Notifications</Text>
                    <View style={styles.settingsGroup}>
                        <SecurityToggle
                            icon={Bell}
                            title="Login Notifications"
                            description="Get notified of new login attempts"
                            value={loginNotifications}
                            onValueChange={(value: boolean) => {
                                setLoginNotifications(value);
                                updateSecuritySetting('loginNotifications', value);
                            }}
                            iconColor="#F39C12"
                        />
                    </View>
                </View>

                {/* Session Management */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Session Management</Text>
                    <View style={styles.settingsGroup}>
                        <SecurityToggle
                            icon={Clock}
                            title="Auto Session Timeout"
                            description="Logout after 30 minutes of inactivity"
                            value={sessionTimeout}
                            onValueChange={(value: boolean) => {
                                setSessionTimeout(value);
                                updateSecuritySetting('sessionTimeout', value);
                            }}
                            iconColor="#E74C3C"
                        />
                    </View>
                </View>

                {/* Advanced Security */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Advanced Security</Text>
                    <View style={styles.settingsGroup}>
                        <SecurityToggle
                            icon={MapPin}
                            title="IP Whitelist"
                            description="Only allow login from trusted IPs"
                            value={ipWhitelist}
                            onValueChange={(value: boolean) => {
                                setIpWhitelist(value);
                                updateSecuritySetting('ipWhitelist', value);
                            }}
                            iconColor="#9B59B6"
                        />
                        <View style={styles.divider} />
                        <SecurityToggle
                            icon={Activity}
                            title="Activity Logging"
                            description="Keep detailed logs of all actions"
                            value={activityLogging}
                            onValueChange={(value: boolean) => {
                                setActivityLogging(value);
                                updateSecuritySetting('activityLogging', value);
                            }}
                            iconColor="#2ECC71"
                        />
                    </View>
                </View>

                {/* Security Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Security Actions</Text>
                    <View style={styles.settingsGroup}>
                        <SecurityAction
                            icon={Eye}
                            title="Login History"
                            description="View recent login attempts"
                            onPress={viewLoginHistory}
                            iconColor="#3498DB"
                        />
                        <View style={styles.divider} />
                        <SecurityAction
                            icon={Smartphone}
                            title="Active Sessions"
                            description="Manage logged in devices"
                            onPress={viewActiveSessions}
                            iconColor="#E67E22"
                        />
                    </View>
                </View>

                {/* Security Tips */}
                <View style={styles.tipsCard}>
                    <Text style={styles.tipsTitle}>ðŸ›¡ï¸ Security Tips</Text>
                    <View style={styles.tip}>
                        <Text style={styles.tipBullet}>â€¢</Text>
                        <Text style={styles.tipText}>Enable two-factor authentication for maximum security</Text>
                    </View>
                    <View style={styles.tip}>
                        <Text style={styles.tipBullet}>â€¢</Text>
                        <Text style={styles.tipText}>Use a strong, unique password</Text>
                    </View>
                    <View style={styles.tip}>
                        <Text style={styles.tipBullet}>â€¢</Text>
                        <Text style={styles.tipText}>Review login history regularly</Text>
                    </View>
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Password Verification Modal */}
            <Modal
                visible={isPasswordModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => {
                    setIsPasswordModalVisible(false);
                    setPendingAction(null);
                }}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Verify Password</Text>
                            <TouchableOpacity
                                onPress={() => {
                                    setIsPasswordModalVisible(false);
                                    setPendingAction(null);
                                }}
                            >
                                <X size={24} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalSubtitle}>
                            Please enter your password to continue with this security change.
                        </Text>

                        <View style={styles.inputContainer}>
                            <Lock size={20} color="#888" />
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Password"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={passwordInput}
                                onChangeText={setPasswordInput}
                                autoCapitalize="none"
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.verifyButton, verifyingPassword && styles.verifyButtonDisabled]}
                            onPress={verifyPassword}
                            disabled={verifyingPassword}
                        >
                            {verifyingPassword ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.verifyButtonText}>Verify & Continue</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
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
    content: {
        flex: 1,
    },
    statusCard: {
        margin: 20,
        padding: 24,
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#F39C1240',
    },
    statusCardSecure: {
        borderColor: '#2ECC7140',
    },
    statusIconContainer: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#F39C1220',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    statusIconContainerSecure: {
        backgroundColor: '#2ECC7120',
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    statusSubtitle: {
        fontSize: 14,
        color: '#888',
        marginBottom: 12,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#F39C1220',
        borderRadius: 12,
    },
    statusBadgeSecure: {
        backgroundColor: '#2ECC7120',
    },
    statusBadgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#F39C12',
    },
    statusBadgeTextSecure: {
        color: '#2ECC71',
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
    },
    actionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingContent: {
        flex: 1,
        marginLeft: 12,
        marginRight: 10,
    },
    settingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    settingDescription: {
        fontSize: 12,
        color: '#888',
        lineHeight: 16,
    },
    divider: {
        height: 1,
        backgroundColor: '#2A2A2A',
        marginLeft: 68,
    },
    tipsCard: {
        margin: 20,
        padding: 16,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#6C63FF',
    },
    tipsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    tip: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    tipBullet: {
        fontSize: 14,
        color: '#6C63FF',
        marginRight: 8,
        marginTop: 2,
    },
    tipText: {
        flex: 1,
        fontSize: 13,
        color: '#888',
        lineHeight: 20,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        width: '100%',
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#888',
        marginBottom: 20,
        lineHeight: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        paddingHorizontal: 12,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    input: {
        flex: 1,
        height: 48,
        color: '#fff',
        marginLeft: 10,
        fontSize: 16,
    },
    verifyButton: {
        height: 48,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    verifyButtonDisabled: {
        backgroundColor: '#6C63FF80',
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
