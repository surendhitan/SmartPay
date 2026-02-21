import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
    Alert,
} from 'react-native';
import { ChevronLeft, Check, Smartphone, Sun, Moon, Sparkles } from 'lucide-react-native';
import { useTheme, ThemeMode } from '../context/ThemeContext';

interface DarkModeSettingsScreenProps {
    navigation: any;
}

export default function DarkModeSettingsScreen({ navigation }: DarkModeSettingsScreenProps) {
    const { themeMode, setThemeMode, colors, isDark } = useTheme();
    const [isUpdating, setIsUpdating] = useState(false);

    const handleThemeChange = async (mode: ThemeMode) => {
        setIsUpdating(true);

        // Apply the theme
        await setThemeMode(mode);

        // Format theme name for display
        const getThemeName = (m: ThemeMode) => {
            switch (m) {
                case 'system': return 'System Default';
                case 'light': return 'Light Modern';
                case 'dark': return 'Dark Mode';
                case 'quiet-light': return 'Quiet Light';
                case 'solarized-light': return 'Solarized Light';
                case 'tokyo-night-light': return 'Tokyo Night Light';
                default: return m;
            }
        };

        // Show success feedback
        setTimeout(() => {
            setIsUpdating(false);
            Alert.alert(
                'Theme Updated!',
                `Your theme has been changed to ${getThemeName(mode)}.`,
                [{ text: 'OK' }]
            );
        }, 500);
    };

    const ThemeOption = ({ mode, title, icon: Icon, description }: any) => {
        const isSelected = themeMode === mode;
        return (
            <TouchableOpacity
                style={[
                    styles.optionCard,
                    isSelected && styles.optionCardSelected
                ]}
                onPress={() => handleThemeChange(mode)}
                activeOpacity={0.7}
                disabled={isUpdating}
            >
                <View style={styles.optionContent}>
                    <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
                        <Icon size={24} color={isSelected ? '#fff' : colors.textSecondary} />
                    </View>
                    <View style={styles.optionTextContainer}>
                        <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
                            {title}
                        </Text>
                        <Text style={styles.optionDescription}>{description}</Text>
                    </View>
                </View>
                {isSelected && (
                    <View style={styles.checkContainer}>
                        <Check size={20} color="#6C63FF" />
                    </View>
                )}
            </TouchableOpacity>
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
                    <ChevronLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Appearance</Text>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.headerSection}>
                    <Sparkles size={48} color="#6C63FF" />
                    <Text style={styles.sectionTitle}>Choose Your Theme</Text>
                    <Text style={styles.sectionSubtitle}>
                        Personalize your SmartPay experience with your preferred theme.
                    </Text>
                </View>

                <View style={styles.optionsContainer}>
                    <ThemeOption
                        mode="system"
                        title="System Default"
                        description="Matches your device settings"
                        icon={Smartphone}
                    />

                    <Text style={styles.groupTitle}>Light Themes</Text>

                    <ThemeOption
                        mode="light"
                        title="Light Modern"
                        description="Clean, standard light appearance"
                        icon={Sun}
                    />
                    <ThemeOption
                        mode="quiet-light"
                        title="Quiet Light"
                        description="Soft beige tones, easy on the eyes"
                        icon={Sun}
                    />
                    <ThemeOption
                        mode="solarized-light"
                        title="Solarized Light"
                        description="Precision colors for reduced eye strain"
                        icon={Sun}
                    />
                    <ThemeOption
                        mode="tokyo-night-light"
                        title="Tokyo Night Light"
                        description="Clean, cool tones from Tokyo"
                        icon={Sun}
                    />

                    <Text style={styles.groupTitle}>Dark Themes</Text>

                    <ThemeOption
                        mode="dark"
                        title="Dark Mode"
                        description="Classic dark theme"
                        icon={Moon}
                    />
                </View>

                {/* Live Preview */}
                <View style={styles.previewSection}>
                    <Text style={styles.previewTitle}>Preview</Text>
                    <View style={[
                        styles.previewContainer,
                        { backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF' }
                    ]}>
                        <View style={styles.previewHeader}>
                            <View style={[
                                styles.previewCircle,
                                { backgroundColor: isDark ? '#444' : '#ddd' }
                            ]} />
                            <View style={[
                                styles.previewLine,
                                { width: 60, backgroundColor: isDark ? '#444' : '#ddd' }
                            ]} />
                        </View>
                        <View style={styles.previewContent}>
                            <View style={[
                                styles.previewLine,
                                { width: '80%', marginBottom: 10, backgroundColor: isDark ? '#333' : '#eee' }
                            ]} />
                            <View style={[
                                styles.previewLine,
                                { width: '60%', backgroundColor: isDark ? '#333' : '#eee' }
                            ]} />
                        </View>
                    </View>
                </View>

                {/* Current Theme Info */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>Current Theme</Text>
                    <Text style={styles.infoValue}>
                        {themeMode === 'system' ? 'System Default' : themeMode === 'light' ? 'Light Mode' : 'Dark Mode'}
                    </Text>
                    <Text style={styles.infoSubtext}>
                        {themeMode === 'system'
                            ? `Currently using ${isDark ? 'dark' : 'light'} mode based on your device settings`
                            : 'Theme is applied across the entire app'}
                    </Text>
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
    headerSection: {
        alignItems: 'center',
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 16,
        marginBottom: 8,
        textAlign: 'center',
    },
    sectionSubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        paddingHorizontal: 20,
    },
    groupTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#666',
        marginTop: 20,
        marginBottom: 10,
        marginLeft: 4,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    optionsContainer: {
        marginBottom: 30,
    },
    optionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        marginBottom: 12,
        backgroundColor: '#2C2C2C',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#2C2C2C',
    },
    optionCardSelected: {
        borderColor: '#6C63FF',
        backgroundColor: '#252525',
    },
    optionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#3A3A3A',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    iconContainerSelected: {
        backgroundColor: '#6C63FF',
    },
    optionTextContainer: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888',
        marginBottom: 4,
    },
    optionTitleSelected: {
        color: '#fff',
    },
    optionDescription: {
        fontSize: 12,
        color: '#666',
    },
    checkContainer: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewSection: {
        marginBottom: 30,
    },
    previewTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    previewContainer: {
        height: 120,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#333',
    },
    previewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    previewCircle: {
        width: 30,
        height: 30,
        borderRadius: 15,
        marginRight: 12,
    },
    previewLine: {
        height: 8,
        borderRadius: 4,
    },
    previewContent: {
        flex: 1,
    },
    infoCard: {
        backgroundColor: '#2C2C2C',
        padding: 20,
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#3A3A3A',
    },
    infoTitle: {
        fontSize: 14,
        color: '#888',
        marginBottom: 8,
    },
    infoValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    infoSubtext: {
        fontSize: 12,
        color: '#666',
        lineHeight: 18,
    },
});
