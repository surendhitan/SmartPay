import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { ChevronLeft, Check, Globe } from 'lucide-react-native';
import { useTheme } from '../context/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import { useLanguage } from '../context/LanguageContext';
import { TranslatedText } from '../components/TranslatedText';

interface LanguageSettingsScreenProps {
    navigation: any;
}

const LANGUAGES = [
    { id: 'en', name: 'English', nativeName: 'English' },
    { id: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { id: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { id: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { id: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { id: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
    { id: 'mr', name: 'Marathi', nativeName: 'मराठी' },
    { id: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
    { id: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
    { id: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
];

export default function LanguageSettingsScreen({ navigation }: LanguageSettingsScreenProps) {
    const { colors, isDark } = useTheme();
    const { language, setLanguage } = useLanguage();

    const handleLanguageSelect = (langId: string) => {
        setLanguage(langId);
    };

    const renderLanguageItem = ({ item }: { item: typeof LANGUAGES[0] }) => {
        const isSelected = language === item.id;

        return (
            <TouchableOpacity
                style={[
                    styles.languageItem,
                    {
                        backgroundColor: colors.card,
                        borderColor: isSelected ? colors.primary : colors.border,
                        borderWidth: isSelected ? 2 : 1
                    }
                ]}
                onPress={() => handleLanguageSelect(item.id)}
            >
                <View style={styles.languageInfo}>
                    <Text style={[styles.nativeName, { color: colors.text }]}>{item.nativeName}</Text>
                    <Text style={[styles.englishName, { color: colors.textSecondary }]}>{item.name}</Text>
                </View>
                {isSelected && (
                    <View style={[styles.checkContainer, { backgroundColor: colors.primary }]}>
                        <Check size={16} color="#fff" />
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={isDark ? "light" : "dark"} />

            {/* Header */}
            <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={[styles.backButton, { backgroundColor: isDark ? '#333' : '#F5F5F5' }]}
                >
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <TranslatedText text="Choose Language" style={[styles.headerTitle, { color: colors.text }]} />
                <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.introContainer}>
                    <Globe size={48} color={colors.primary} style={{ marginBottom: 16 }} />

                    <TranslatedText
                        text="Select your preferred language"
                        style={[styles.introTitle, { color: colors.text }]}
                    />
                    <TranslatedText
                        text="The app content will appear in the language you select."
                        style={[styles.introSubtitle, { color: colors.textSecondary }]}
                    />
                </View>

                <View style={styles.listContainer}>
                    {LANGUAGES.map((item) => (
                        <View key={item.id} style={{ marginBottom: 12 }}>
                            {renderLanguageItem({ item })}
                        </View>
                    ))}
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
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 50,
        paddingBottom: 20,
        borderBottomWidth: 1,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    content: {
        padding: 20,
    },
    introContainer: {
        alignItems: 'center',
        marginBottom: 30,
        marginTop: 10,
    },
    introTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 8,
        textAlign: 'center',
    },
    introSubtitle: {
        fontSize: 14,
        textAlign: 'center',
        paddingHorizontal: 20,
        lineHeight: 20,
    },
    listContainer: {
        width: '100%',
    },
    languageItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    languageInfo: {
        flexDirection: 'column',
    },
    nativeName: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    englishName: {
        fontSize: 14,
    },
    checkContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
