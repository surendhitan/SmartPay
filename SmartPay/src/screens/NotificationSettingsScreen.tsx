import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Switch,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { Bell, RefreshCw, ChevronLeft } from 'lucide-react-native';

interface NotificationSettingsScreenProps {
    navigation: any;
    route: any;
}

export default function NotificationSettingsScreen({ navigation, route }: NotificationSettingsScreenProps) {
    const user = route.params?.user || {};
    const isUser = !user.role || user.role === 'user'; // Default to user (light mode) if role unspecified

    const [pushEnabled, setPushEnabled] = useState(true);
    const [emailEnabled, setEmailEnabled] = useState(true);
    const [promotionalEnabled, setPromotionalEnabled] = useState(false);
    const [transactionEnabled, setTransactionEnabled] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);

    // Dynamic Theme
    const theme = {
        bg: isUser ? '#F5F5F5' : '#121212',
        cardBg: isUser ? '#FFFFFF' : '#2C2C2C', // Sections/Header
        text: isUser ? '#333333' : '#FFFFFF',
        subText: isUser ? '#666666' : '#888888',
        border: isUser ? '#E0E0E0' : '#3A3A3A',
        primary: '#6C63FF',
        backButtonBg: isUser ? '#F0F0F0' : 'transparent'
    };

    const handleUpdateNow = () => {
        setIsUpdating(true);
        // Simulate an API call
        setTimeout(() => {
            setIsUpdating(false);
            Alert.alert('Success', 'Notification settings updated successfully');
        }, 1500);
    };

    const NotificationOption = ({ title, subtitle, value, onValueChange }: any) => (
        <View style={[styles.optionContainer, { borderBottomColor: theme.border }]}>
            <View style={styles.optionTextContainer}>
                <Text style={[styles.optionTitle, { color: theme.text }]}>{title}</Text>
                <Text style={[styles.optionSubtitle, { color: theme.subText }]}>{subtitle}</Text>
            </View>
            <Switch
                trackColor={{ false: '#767577', true: theme.primary }}
                thumbColor={'#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={onValueChange}
                value={value}
            />
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: theme.bg }]}>
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.cardBg, borderBottomColor: theme.border }]}>
                <TouchableOpacity
                    style={[styles.backButton, { backgroundColor: theme.backButtonBg, borderRadius: 20 }]}
                    onPress={() => navigation.goBack()}
                >
                    <ChevronLeft size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Notifications</Text>
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: theme.primary }]}>General</Text>
                    <NotificationOption
                        title="Push Notifications"
                        subtitle="Receive push notifications on this device"
                        value={pushEnabled}
                        onValueChange={setPushEnabled}
                    />
                    <NotificationOption
                        title="Email Notifications"
                        subtitle="Receive updates via email"
                        value={emailEnabled}
                        onValueChange={setEmailEnabled}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={[styles.sectionHeader, { color: theme.primary }]}>Types</Text>
                    <NotificationOption
                        title="Transaction Alerts"
                        subtitle="Get notified about payments and transfers"
                        value={transactionEnabled}
                        onValueChange={setTransactionEnabled}
                    />
                    <NotificationOption
                        title="Promotions & Offers"
                        subtitle="Stay updated on latest deals"
                        value={promotionalEnabled}
                        onValueChange={setPromotionalEnabled}
                    />
                </View>

                {/* Update Now Action */}
                <View style={[styles.actionContainer, { backgroundColor: theme.cardBg }]}>
                    <Text style={[styles.actionDescription, { color: theme.subText }]}>
                        Sync your notification preferences across all devices.
                    </Text>
                    <TouchableOpacity
                        style={[styles.updateButton, { backgroundColor: theme.primary }]}
                        onPress={handleUpdateNow}
                        disabled={isUpdating}
                    >
                        {isUpdating ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <RefreshCw size={20} color="#fff" style={styles.buttonIcon} />
                                <Text style={styles.updateButtonText}>Update Now</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
        borderBottomWidth: 1,
    },
    backButton: {
        padding: 8,
        marginRight: 16,
        justifyContent: 'center',
        alignItems: 'center',
        width: 40,
        height: 40,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 20,
    },
    section: {
        marginBottom: 30,
    },
    sectionHeader: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    optionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
    },
    optionTextContainer: {
        flex: 1,
        paddingRight: 16,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '500',
        marginBottom: 4,
    },
    optionSubtitle: {
        fontSize: 13,
    },
    actionContainer: {
        marginTop: 20,
        alignItems: 'center',
        padding: 24,
        borderRadius: 16,
    },
    actionDescription: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
    },
    updateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        width: '100%',
    },
    buttonIcon: {
        marginRight: 8,
    },
    updateButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
