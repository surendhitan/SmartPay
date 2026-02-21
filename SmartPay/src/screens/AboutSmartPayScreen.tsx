import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    Linking,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { ChevronLeft, Globe, FileText, Shield, Twitter, Facebook, Instagram, RefreshCw } from 'lucide-react-native';

interface AboutSmartPayScreenProps {
    navigation: any;
}

export default function AboutSmartPayScreen({ navigation }: AboutSmartPayScreenProps) {
    const [isCheckingForUpdates, setIsCheckingForUpdates] = useState(false);
    const [appVersion, setAppVersion] = useState('1.0.0');

    const handleUpdateCheck = () => {
        setIsCheckingForUpdates(true);
        // Simulate checking for updates
        setTimeout(() => {
            setIsCheckingForUpdates(false);
            Alert.alert('Up to Date', 'You are using the latest version of SmartPay.');
        }, 2000);
    };

    const LinkItem = ({ icon: Icon, title, url }: any) => (
        <TouchableOpacity
            style={styles.linkItem}
            onPress={() => Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open link'))}
        >
            <View style={styles.linkIconContainer}>
                <Icon size={20} color="#6C63FF" />
            </View>
            <Text style={styles.linkTitle}>{title}</Text>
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
                    <ChevronLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>About SmartPay</Text>
            </View>

            <ScrollView style={styles.content}>
                {/* App Logo & Version */}
                <View style={styles.appInfoContainer}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>S</Text>
                    </View>
                    <Text style={styles.appName}>SmartPay</Text>
                    <Text style={styles.versionText}>Version {appVersion}</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>BETA</Text>
                    </View>
                </View>

                {/* Description */}
                <Text style={styles.description}>
                    SmartPay is your trusted digital wallet and payment platform.
                    Experience seamless transactions, secure payments, and
                    effortless money management all in one place.
                </Text>

                {/* Update Action */}
                <View style={styles.updateContainer}>
                    <TouchableOpacity
                        style={styles.updateButton}
                        onPress={handleUpdateCheck}
                        disabled={isCheckingForUpdates}
                    >
                        {isCheckingForUpdates ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <RefreshCw size={20} color="#fff" style={styles.buttonIcon} />
                                <Text style={styles.updateButtonText}>Check for Updates</Text>
                            </>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.lastCheckedText}>
                        Last checked: Today
                    </Text>
                </View>

                {/* Links */}
                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Legal & Information</Text>
                    <LinkItem
                        icon={Globe}
                        title="Visit Website"
                        url="https://example.com"
                    />
                    <LinkItem
                        icon={FileText}
                        title="Terms of Service"
                        url="https://example.com/terms"
                    />
                    <LinkItem
                        icon={Shield}
                        title="Privacy Policy"
                        url="https://example.com/privacy"
                    />
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionHeader}>Follow Us</Text>
                    <View style={styles.socialRow}>
                        <TouchableOpacity style={styles.socialButton}>
                            <Twitter size={24} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <Facebook size={24} color="#fff" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.socialButton}>
                            <Instagram size={24} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>

                <Text style={styles.copyright}>
                    © 2026 SmartPay Inc. All rights reserved.
                </Text>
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
    appInfoContainer: {
        alignItems: 'center',
        marginBottom: 24,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    versionText: {
        fontSize: 16,
        color: '#888',
        marginBottom: 8,
    },
    badge: {
        backgroundColor: '#6C63FF20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        color: '#6C63FF',
        fontSize: 12,
        fontWeight: 'bold',
    },
    description: {
        fontSize: 14,
        color: '#AAA',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
        paddingHorizontal: 10,
    },
    updateContainer: {
        marginBottom: 30,
        alignItems: 'center',
    },
    updateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#6C63FF',
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 12,
        width: '100%',
        marginBottom: 8,
    },
    buttonIcon: {
        marginRight: 8,
    },
    updateButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    lastCheckedText: {
        fontSize: 12,
        color: '#666',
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
    linkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#3A3A3A',
    },
    linkIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    linkTitle: {
        fontSize: 16,
        color: '#fff',
    },
    socialRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
    },
    socialButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#2C2C2C',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#3A3A3A',
    },
    copyright: {
        textAlign: 'center',
        color: '#666',
        fontSize: 12,
        marginBottom: 40,
    },
});
