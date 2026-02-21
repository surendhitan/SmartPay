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
import { ChevronLeft, RefreshCw, Fingerprint, Lock, Eye, Share2 } from 'lucide-react-native';

interface PrivacySecuritySettingsScreenProps {
    navigation: any;
}

export default function PrivacySecuritySettingsScreen({ navigation }: PrivacySecuritySettingsScreenProps) {
    const [biometricEnabled, setBiometricEnabled] = useState(false);
    const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);
    const [profileVisibility, setProfileVisibility] = useState(true);
    const [dataSharing, setDataSharing] = useState(false);
    const [isUpdating, setIsUpdating] = useState(false);

    const handleUpdateNow = () => {
        setIsUpdating(true);
        // Simulate API call to update security settings
        setTimeout(() => {
            setIsUpdating(false);
            Alert.alert('Success', 'Privacy and security settings updated successfully');
        }, 1500);
    };

    const SecurityOption = ({ icon: Icon, title, subtitle, value, onValueChange }: any) => (
        <View style={styles.optionContainer}>
            <View style={styles.optionIconContainer}>
                <Icon size={20} color="#6C63FF" />
            </View>
            <View style={styles.optionTextContainer}>
                <Text style={styles.optionTitle}>{title}</Text>
                <Text style={styles.optionSubtitle}>{subtitle}</Text>
            </View>
            <Switch
                trackColor={{ false: '#767577', true: '#6C63FF' }}
                thumbColor={value ? '#f4f3f4' : '#f4f3f4'}
                ios_backgroundColor="#3e3e3e"
                onValueChange={onValueChange}
                value={value}
            />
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
                    <ChevronLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Privacy & Security</Text>
            </View>

            <ScrollView style={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Security</Text>
                    <SecurityOption
                        icon={Fingerprint}
                        title="Biometric Login"
                        subtitle="Use fingerprint or face ID to login"
                        value={biometricEnabled}
                        onValueChange={setBiometricEnabled}
                    />
                    <SecurityOption
                        icon={Lock}
                        title="Two-Factor Auth"
                        subtitle="Add an extra layer of security"
                        value={twoFactorEnabled}
                        onValueChange={setTwoFactorEnabled}
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Privacy</Text>
                    <SecurityOption
                        icon={Eye}
                        title="Profile Visibility"
                        subtitle="Allow others to find you by phone number"
                        value={profileVisibility}
                        onValueChange={setProfileVisibility}
                    />
                    <SecurityOption
                        icon={Share2}
                        title="Data Sharing"
                        subtitle="Share usage data for app improvement"
                        value={dataSharing}
                        onValueChange={setDataSharing}
                    />
                </View>

                {/* Additional Info */}
                <View style={styles.infoContainer}>
                    <Text style={styles.infoText}>
                        Your security is our top priority. Changes made here will be applied across all your logged-in devices.
                    </Text>
                </View>

                {/* Update Now Action */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={styles.updateButton}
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
        backgroundColor: '#1E1E1E',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        paddingTop: 50,
        backgroundColor: '#2C2C2C',
        borderBottomWidth: 1,
        borderBottomColor: '#3A3A3A',
    },
    backButton: {
        padding: 8,
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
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
        color: '#6C63FF',
        marginBottom: 15,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    optionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#3A3A3A',
    },
    optionIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    optionTextContainer: {
        flex: 1,
        paddingRight: 16,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '500',
        color: '#fff',
        marginBottom: 4,
    },
    optionSubtitle: {
        fontSize: 12,
        color: '#888',
    },
    infoContainer: {
        padding: 16,
        backgroundColor: '#2C2C2C',
        borderRadius: 12,
        marginBottom: 20,
    },
    infoText: {
        color: '#888',
        fontSize: 13,
        textAlign: 'center',
        lineHeight: 20,
    },
    actionContainer: {
        marginBottom: 30,
        alignItems: 'center',
    },
    updateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#6C63FF',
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
