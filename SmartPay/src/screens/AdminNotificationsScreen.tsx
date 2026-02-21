import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
    RefreshControl,
    Switch,
    Modal,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import {
    ArrowLeft,
    Bell,
    Send,
    Users,
    MessageSquare,
    Clock,
    CheckCircle,
    AlertCircle,
    Edit2,
    X,
    Save
} from 'lucide-react-native';
import { API_URL } from '../config';

interface AdminNotificationsScreenProps {
    navigation: any;
    route: any;
}

interface NotificationSetting {
    enabled: boolean;
    template: string;
}

export default function AdminNotificationsScreen({ navigation, route }: AdminNotificationsScreenProps) {
    const admin = route.params?.user || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('send'); // send, history, settings

    // Send Notification
    const [notificationTitle, setNotificationTitle] = useState('');
    const [notificationMessage, setNotificationMessage] = useState('');
    const [sendToAll, setSendToAll] = useState(true);
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
    const [sending, setSending] = useState(false);

    // Notification History
    const [notifications, setNotifications] = useState<any[]>([]);

    // Notification Settings
    const [settings, setSettings] = useState<{ [key: string]: NotificationSetting }>({
        autoNotifyNewUser: { enabled: true, template: '' },
        autoNotifyTransaction: { enabled: true, template: '' },
        autoNotifyLowBalance: { enabled: false, template: '' },
        autoNotifyPromotion: { enabled: true, template: '' }
    });

    // Template Editing
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [editingKey, setEditingKey] = useState<string | null>(null);
    const [editingTemplate, setEditingTemplate] = useState('');
    const [editingTitle, setEditingTitle] = useState('');

    useEffect(() => {
        loadNotifications();
        loadNotificationSettings();
    }, []);

    const loadNotifications = async () => {
        try {
            const response = await fetch(`${API_URL}/admin/notifications`);
            const data = await response.json();

            if (data.success) {
                setNotifications(data.notifications || []);
            }
        } catch (error) {
            console.error('âŒ Error loading notifications:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const loadNotificationSettings = async () => {
        try {
            const response = await fetch(`${API_URL}/admin/notification-settings`);
            const data = await response.json();

            if (data.success) {
                setSettings(data.settings);
            }
        } catch (error) {
            console.error('âŒ Error loading notification settings:', error);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadNotifications();
        loadNotificationSettings();
    };

    const handleSendNotification = async () => {
        if (!notificationTitle || !notificationMessage) {
            Alert.alert('Error', 'Please enter title and message');
            return;
        }

        setSending(true);
        try {
            const response = await fetch(`${API_URL}/admin/send-notification`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: notificationTitle,
                    message: notificationMessage,
                    sendToAll,
                    userIds: selectedUsers
                })
            });

            const data = await response.json();

            if (data.success) {
                Alert.alert('Success', `Notification sent to ${data.recipientCount} user(s)!`);
                setNotificationTitle('');
                setNotificationMessage('');
                loadNotifications();
                setActiveTab('history');
            } else {
                Alert.alert('Error', data.message || 'Failed to send notification');
            }
        } catch (error) {
            console.error('âŒ Error sending notification:', error);
            Alert.alert('Error', 'Failed to send notification. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const handleSaveSettings = async () => {
        try {
            const response = await fetch(`${API_URL}/admin/notification-settings`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(settings)
            });

            const data = await response.json();

            if (data.success) {
                Alert.alert('Success', 'Notification settings saved!');
            } else {
                Alert.alert('Error', data.message || 'Failed to save settings');
            }
        } catch (error) {
            console.error('âŒ Error saving settings:', error);
            Alert.alert('Error', 'Failed to save settings');
        }
    };

    const toggleSetting = (key: string) => {
        setSettings(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                enabled: !prev[key].enabled
            }
        }));
    };

    const openEditTemplate = (key: string, title: string) => {
        setEditingKey(key);
        setEditingTitle(title);
        setEditingTemplate(settings[key]?.template || '');
        setEditModalVisible(true);
    };

    const saveTemplate = () => {
        if (editingKey) {
            setSettings(prev => ({
                ...prev,
                [editingKey]: {
                    ...prev[editingKey],
                    template: editingTemplate
                }
            }));
            setEditModalVisible(false);
        }
    };

    const TabButton = ({ tab, label, icon: Icon }: any) => (
        <TouchableOpacity
            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab)}
        >
            <Icon size={18} color={activeTab === tab ? '#6C63FF' : '#888'} />
            <Text style={[styles.tabButtonText, activeTab === tab && styles.tabButtonTextActive]}>
                {label}
            </Text>
        </TouchableOpacity>
    );

    const NotificationCard = ({ notification }: any) => (
        <View style={styles.notificationCard}>
            <View style={styles.notificationHeader}>
                <View style={[styles.notificationIcon, { backgroundColor: notification.status === 'sent' ? '#2ECC7120' : '#F39C1220' }]}>
                    {notification.status === 'sent' ? (
                        <CheckCircle size={20} color="#2ECC71" />
                    ) : (
                        <Clock size={20} color="#F39C12" />
                    )}
                </View>
                <View style={styles.notificationInfo}>
                    <Text style={styles.notificationTitle}>{notification.title}</Text>
                    <Text style={styles.notificationMessage} numberOfLines={2}>{notification.message}</Text>
                </View>
            </View>
            <View style={styles.notificationFooter}>
                <Text style={styles.notificationRecipients}>
                    {notification.recipientCount} recipient(s)
                </Text>
                <Text style={styles.notificationTime}>{notification.time}</Text>
            </View>
        </View>
    );

    const SettingItem = ({ configKey, icon: Icon, title, description, iconColor = '#6C63FF' }: any) => {
        const setting = settings[configKey] || { enabled: false, template: '' };

        return (
            <View style={styles.settingItem}>
                <View style={styles.settingHeader}>
                    <View style={styles.settingTitleContainer}>
                        <View style={[styles.settingIcon, { backgroundColor: `${iconColor}20` }]}>
                            <Icon size={20} color={iconColor} />
                        </View>
                        <View style={styles.settingContent}>
                            <Text style={styles.settingTitle}>{title}</Text>
                            <Text style={styles.settingDescription}>{description}</Text>
                        </View>
                    </View>
                    <Switch
                        value={setting.enabled}
                        onValueChange={() => toggleSetting(configKey)}
                        trackColor={{ false: '#3A3A3A', true: '#6C63FF80' }}
                        thumbColor={setting.enabled ? '#6C63FF' : '#888'}
                    />
                </View>

                {setting.enabled && (
                    <View style={styles.templateSection}>
                        <Text style={styles.templateLabel}>Message Template:</Text>
                        <View style={styles.templatePreview}>
                            <Text style={styles.templateText} numberOfLines={2}>
                                {setting.template || 'No template set'}
                            </Text>
                            <TouchableOpacity
                                style={styles.editButton}
                                onPress={() => openEditTemplate(configKey, title)}
                            >
                                <Edit2 size={16} color="#6C63FF" />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
            </View>
        );
    };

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
                <Text style={styles.headerTitle}>Notifications</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabs}>
                <TabButton tab="send" label="Send" icon={Send} />
                <TabButton tab="history" label="History" icon={Clock} />
                <TabButton tab="settings" label="Settings" icon={Bell} />
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {/* Send Notification Tab */}
                {activeTab === 'send' && (
                    <View style={styles.sendSection}>
                        <View style={styles.infoCard}>
                            <Bell size={20} color="#6C63FF" />
                            <Text style={styles.infoText}>
                                Send notifications to your customers about updates, promotions, or important information.
                            </Text>
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Notification Title</Text>
                            <TextInput
                                style={styles.input}
                                value={notificationTitle}
                                onChangeText={setNotificationTitle}
                                placeholder="Enter notification title"
                                placeholderTextColor="#666"
                            />
                        </View>

                        <View style={styles.formGroup}>
                            <Text style={styles.label}>Message</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                value={notificationMessage}
                                onChangeText={setNotificationMessage}
                                placeholder="Enter your message here..."
                                placeholderTextColor="#666"
                                multiline
                                numberOfLines={5}
                                textAlignVertical="top"
                            />
                        </View>

                        <View style={styles.recipientSection}>
                            <View style={styles.recipientHeader}>
                                <Users size={20} color="#888" />
                                <Text style={styles.recipientTitle}>Recipients</Text>
                            </View>
                            <View style={styles.recipientToggle}>
                                <Text style={styles.recipientLabel}>Send to all users</Text>
                                <Switch
                                    value={sendToAll}
                                    onValueChange={setSendToAll}
                                    trackColor={{ false: '#3A3A3A', true: '#6C63FF80' }}
                                    thumbColor={sendToAll ? '#6C63FF' : '#888'}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.sendButton, sending && styles.sendButtonDisabled]}
                            onPress={handleSendNotification}
                            disabled={sending}
                        >
                            <Send size={20} color="#fff" />
                            <Text style={styles.sendButtonText}>
                                {sending ? 'Sending...' : 'Send Notification'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <View style={styles.historySection}>
                        {notifications.length === 0 ? (
                            <View style={styles.emptyState}>
                                <Bell size={48} color="#666" />
                                <Text style={styles.emptyStateText}>No notifications sent yet</Text>
                                <Text style={styles.emptyStateSubtext}>
                                    Send your first notification to customers
                                </Text>
                            </View>
                        ) : (
                            <View style={styles.notificationsList}>
                                {notifications.map((notification, index) => (
                                    <NotificationCard key={index} notification={notification} />
                                ))}
                            </View>
                        )}
                    </View>
                )}

                {/* Settings Tab */}
                {activeTab === 'settings' && (
                    <View style={styles.settingsSection}>
                        <View style={styles.infoCard}>
                            <Bell size={20} color="#6C63FF" />
                            <Text style={styles.infoText}>
                                Configure automatic notifications and customize their messages.
                            </Text>
                        </View>

                        <View style={styles.settingsGroup}>
                            <SettingItem
                                configKey="autoNotifyNewUser"
                                icon={Users}
                                title="New User Welcome"
                                description="Send welcome notification to new users"
                                iconColor="#6C63FF"
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                configKey="autoNotifyTransaction"
                                icon={CheckCircle}
                                title="Transaction Confirmation"
                                description="Notify users on successful transactions"
                                iconColor="#2ECC71"
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                configKey="autoNotifyLowBalance"
                                icon={AlertCircle}
                                title="Low Balance Alert"
                                description="Alert users when balance is low"
                                iconColor="#E74C3C"
                            />
                            <View style={styles.divider} />
                            <SettingItem
                                configKey="autoNotifyPromotion"
                                icon={MessageSquare}
                                title="Promotional Messages"
                                description="Send promotional offers and updates"
                                iconColor="#F39C12"
                            />
                        </View>

                        <TouchableOpacity
                            style={styles.saveButton}
                            onPress={handleSaveSettings}
                        >
                            <Save size={20} color="#fff" />
                            <Text style={styles.saveButtonText}>Save Settings</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Template Edit Modal */}
            <Modal
                visible={editModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setEditModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Edit Template</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <X size={24} color="#888" />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.modalSubtitle}>{editingTitle}</Text>

                        <TextInput
                            style={[styles.input, styles.modalInput]}
                            value={editingTemplate}
                            onChangeText={setEditingTemplate}
                            multiline
                            placeholder="Enter template message..."
                            placeholderTextColor="#666"
                            textAlignVertical="top"
                        />

                        <Text style={styles.modalHint}>
                            Use {'{variable}'} for dynamic content (e.g. {'{amount}'}, {'{name}'})
                        </Text>

                        <TouchableOpacity style={styles.modalSaveButton} onPress={saveTemplate}>
                            <Save size={20} color="#fff" />
                            <Text style={styles.modalSaveButtonText}>Update Template</Text>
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
    tabs: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    tabButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 12,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
    },
    tabButtonActive: {
        backgroundColor: '#6C63FF20',
        borderWidth: 1,
        borderColor: '#6C63FF',
    },
    tabButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888',
    },
    tabButtonTextActive: {
        color: '#6C63FF',
    },
    content: {
        flex: 1,
    },
    sendSection: {
        paddingHorizontal: 20,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        backgroundColor: '#6C63FF20',
        borderRadius: 12,
        marginBottom: 20,
    },
    infoText: {
        flex: 1,
        fontSize: 13,
        color: '#888',
        lineHeight: 18,
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 14,
        color: '#fff',
        borderWidth: 1,
        borderColor: '#2A2A2A',
    },
    textArea: {
        height: 120,
        paddingTop: 14,
    },
    recipientSection: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    recipientHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    recipientTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    recipientToggle: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    recipientLabel: {
        fontSize: 14,
        color: '#fff',
    },
    sendButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
    },
    sendButtonDisabled: {
        opacity: 0.6,
    },
    sendButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    historySection: {
        paddingHorizontal: 20,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyStateText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginTop: 16,
    },
    emptyStateSubtext: {
        fontSize: 14,
        color: '#888',
        marginTop: 8,
    },
    notificationsList: {
        gap: 12,
    },
    notificationCard: {
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        padding: 16,
    },
    notificationHeader: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    notificationIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    notificationInfo: {
        flex: 1,
    },
    notificationTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    notificationMessage: {
        fontSize: 12,
        color: '#888',
        lineHeight: 16,
    },
    notificationFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#2A2A2A',
    },
    notificationRecipients: {
        fontSize: 12,
        color: '#6C63FF',
    },
    notificationTime: {
        fontSize: 12,
        color: '#666',
    },
    settingsSection: {
        paddingHorizontal: 20,
    },
    settingsGroup: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    settingItem: {
        marginBottom: 16,
    },
    settingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    settingTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    settingIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    settingContent: {
        marginLeft: 12,
        flex: 1,
    },
    settingTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    settingDescription: {
        fontSize: 12,
        color: '#888',
        lineHeight: 16,
    },
    templateSection: {
        marginLeft: 52,
        backgroundColor: '#00000040',
        borderRadius: 8,
        padding: 12,
        marginTop: 4,
    },
    templateLabel: {
        fontSize: 11,
        color: '#888',
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    templatePreview: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    templateText: {
        fontSize: 13,
        color: '#ccc',
        flex: 1,
        marginRight: 8,
        fontStyle: 'italic',
    },
    editButton: {
        padding: 6,
        backgroundColor: '#6C63FF20',
        borderRadius: 6,
    },
    divider: {
        height: 1,
        backgroundColor: '#2A2A2A',
        marginVertical: 16,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        backgroundColor: '#2ECC71',
        borderRadius: 12,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        minHeight: 400,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    modalSubtitle: {
        fontSize: 16,
        color: '#6C63FF',
        marginBottom: 16,
    },
    modalInput: {
        height: 150,
        textAlignVertical: 'top',
        marginBottom: 12,
    },
    modalHint: {
        fontSize: 12,
        color: '#888',
        marginBottom: 24,
    },
    modalSaveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 16,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
    },
    modalSaveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
});
