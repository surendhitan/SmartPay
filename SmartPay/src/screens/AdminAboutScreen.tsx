import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Linking
} from 'react-native';
import {
    ArrowLeft,
    Info,
    Shield,
    FileText,
    Globe,
    Github,
    Twitter,
    Linkedin,
    ExternalLink
} from 'lucide-react-native';

interface AdminAboutScreenProps {
    navigation: any;
}

export default function AdminAboutScreen({ navigation }: AdminAboutScreenProps) {
    const appVersion = '1.0.0';
    const buildNumber = '20260113';

    const openLink = (url: string) => {
        Linking.canOpenURL(url).then(supported => {
            if (supported) {
                Linking.openURL(url);
            }
        });
    };

    const LinkItem = ({ icon: Icon, title, url }: any) => (
        <TouchableOpacity style={styles.linkItem} onPress={() => openLink(url)}>
            <View style={styles.linkContent}>
                <View style={styles.linkIcon}>
                    <Icon size={20} color="#6C63FF" />
                </View>
                <Text style={styles.linkTitle}>{title}</Text>
            </View>
            <ExternalLink size={16} color="#666" />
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
                <Text style={styles.headerTitle}>About SmartPay</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* App Logo & Version */}
                <View style={styles.brandSection}>
                    <View style={styles.logoContainer}>
                        <Text style={styles.logoText}>S</Text>
                    </View>
                    <Text style={styles.appName}>SmartPay Admin</Text>
                    <Text style={styles.versionText}>Version {appVersion} (Build {buildNumber})</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>BETA</Text>
                    </View>
                </View>

                {/* Description */}
                <View style={styles.section}>
                    <Text style={styles.description}>
                        SmartPay is a comprehensive digital payment solution designed to simplify transactions for regular users and provide powerful management tools for administrators.
                    </Text>
                    <Text style={styles.description}>
                        This Admin Dashboard allows you to manage users, monitor transactions, generate reports, and configure system settings with ease and security.
                    </Text>
                </View>

                {/* Legal & Links */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Legal & Privacy</Text>
                    <View style={styles.linksGroup}>
                        <LinkItem
                            icon={Shield}
                            title="Privacy Policy"
                            url="https://smartpay.com/privacy"
                        />
                        <View style={styles.divider} />
                        <LinkItem
                            icon={FileText}
                            title="Terms of Service"
                            url="https://smartpay.com/terms"
                        />
                        <View style={styles.divider} />
                        <LinkItem
                            icon={FileText}
                            title="Open Source Licenses"
                            url="https://smartpay.com/licenses"
                        />
                    </View>
                </View>

                {/* Connect */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Connect with Us</Text>
                    <View style={styles.linksGroup}>
                        <LinkItem
                            icon={Globe}
                            title="Website"
                            url="https://smartpay.com"
                        />
                        <View style={styles.divider} />
                        <LinkItem
                            icon={Github}
                            title="GitHub"
                            url="https://github.com/smartpay"
                        />
                        <View style={styles.divider} />
                        <LinkItem
                            icon={Twitter}
                            title="Twitter"
                            url="https://twitter.com/smartpay"
                        />
                    </View>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.copyright}>© 2026 SmartPay Inc. All rights reserved.</Text>
                    <Text style={styles.madeWith}>Made with ❤️ by SmartPay Team</Text>
                </View>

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
    content: {
        flex: 1,
        paddingHorizontal: 20,
    },
    brandSection: {
        alignItems: 'center',
        marginVertical: 30,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 20,
        backgroundColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 10,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    logoText: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#fff',
    },
    appName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    versionText: {
        fontSize: 14,
        color: '#888',
        marginBottom: 12,
    },
    badge: {
        paddingHorizontal: 12,
        paddingVertical: 4,
        backgroundColor: '#6C63FF20',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#6C63FF40',
    },
    badgeText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#6C63FF',
    },
    section: {
        marginBottom: 30,
    },
    description: {
        fontSize: 14,
        color: '#CCC',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 12,
        paddingHorizontal: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 16,
        marginLeft: 4,
    },
    linksGroup: {
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        overflow: 'hidden',
    },
    linkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
    },
    linkContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    linkIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#6C63FF10',
        justifyContent: 'center',
        alignItems: 'center',
    },
    linkTitle: {
        fontSize: 15,
        color: '#fff',
        fontWeight: '500',
    },
    divider: {
        height: 1,
        backgroundColor: '#2A2A2A',
        marginLeft: 64,
    },
    footer: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 20,
    },
    copyright: {
        fontSize: 12,
        color: '#666',
        marginBottom: 8,
    },
    madeWith: {
        fontSize: 12,
        color: '#888',
    },
});
