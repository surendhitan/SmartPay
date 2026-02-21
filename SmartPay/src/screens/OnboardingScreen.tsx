import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Dimensions,
    FlatList,
    Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Smartphone, Shield, Zap, TrendingUp, Users, CreditCard } from 'lucide-react-native';
import { TranslatedText } from '../components/TranslatedText';

const { width } = Dimensions.get('window');

const slides = [
    {
        id: '1',
        title: 'Welcome to SmartPay',
        description: 'Your trusted UPI payment companion for fast and secure transactions',
        icon: Smartphone,
        color: '#6C63FF',
    },
    {
        id: '2',
        title: 'Instant Transfers',
        description: 'Send and receive money instantly to anyone using their UPI ID',
        icon: Zap,
        color: '#2ECC71',
    },
    {
        id: '3',
        title: 'Track Your Spending',
        description: 'Monitor all your transactions and manage your finances effortlessly',
        icon: TrendingUp,
        color: '#E74C3C',
    },
    {
        id: '4',
        title: 'Bank-Grade Security',
        description: 'Your money and data are protected with advanced encryption',
        icon: Shield,
        color: '#F39C12',
    },
];

export default function OnboardingScreen({ navigation }: any) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const scrollX = useRef(new Animated.Value(0)).current;
    const slidesRef = useRef<FlatList>(null);

    const viewableItemsChanged = useRef(({ viewableItems }: any) => {
        setCurrentIndex(viewableItems[0]?.index || 0);
    }).current;

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

    const scrollTo = () => {
        if (currentIndex < slides.length - 1) {
            slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
        } else {
            navigation.replace('Login');
        }
    };

    const skipToLogin = () => {
        navigation.replace('Login');
    };

    const Slide = ({ item }: any) => {
        const Icon = item.icon;
        return (
            <View style={[styles.slide, { width }]}>
                <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
                    <Icon size={64} color={item.color} />
                </View>
                <TranslatedText style={styles.title} text={item.title} />
                <TranslatedText style={styles.description} text={item.description} />
            </View>
        );
    };

    const Paginator = () => {
        return (
            <View style={styles.paginatorContainer}>
                {slides.map((_, i) => {
                    const inputRange = [(i - 1) * width, i * width, (i + 1) * width];

                    const dotWidth = scrollX.interpolate({
                        inputRange,
                        outputRange: [10, 30, 10],
                        extrapolate: 'clamp',
                    });

                    const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.3, 1, 0.3],
                        extrapolate: 'clamp',
                    });

                    return (
                        <Animated.View
                            key={i.toString()}
                            style={[styles.dot, { width: dotWidth, opacity }]}
                        />
                    );
                })}
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            {/* Skip Button */}
            <TouchableOpacity style={styles.skipButton} onPress={skipToLogin}>
                <TranslatedText style={styles.skipText} text="Skip" />
            </TouchableOpacity>

            {/* Slides */}
            <View style={{ flex: 3 }}>
                <FlatList
                    data={slides}
                    renderItem={({ item }) => <Slide item={item} />}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    pagingEnabled
                    bounces={false}
                    keyExtractor={(item) => item.id}
                    onScroll={Animated.event(
                        [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                        { useNativeDriver: false }
                    )}
                    onViewableItemsChanged={viewableItemsChanged}
                    viewabilityConfig={viewConfig}
                    ref={slidesRef}
                />
            </View>

            {/* Paginator */}
            <Paginator />

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity style={styles.nextButton} onPress={scrollTo}>
                    <TranslatedText
                        style={styles.nextButtonText}
                        text={currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
                    />
                </TouchableOpacity>

                {currentIndex === slides.length - 1 && (
                    <TouchableOpacity
                        style={styles.registerButton}
                        onPress={() => navigation.navigate('Register')}
                    >
                        <TranslatedText style={styles.registerButtonText} text="Create New Account" />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
        justifyContent: 'center',
        alignItems: 'center',
    },
    skipButton: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    skipText: {
        color: '#6C63FF',
        fontSize: 16,
        fontWeight: '600',
    },
    slide: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    iconContainer: {
        width: 140,
        height: 140,
        borderRadius: 70,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 16,
    },
    description: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    paginatorContainer: {
        flexDirection: 'row',
        height: 64,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dot: {
        height: 10,
        borderRadius: 5,
        backgroundColor: '#6C63FF',
        marginHorizontal: 4,
    },
    buttonContainer: {
        paddingHorizontal: 24,
        paddingBottom: 40,
        width: '100%',
    },
    nextButton: {
        backgroundColor: '#6C63FF',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    registerButton: {
        backgroundColor: 'transparent',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#6C63FF',
    },
    registerButtonText: {
        color: '#6C63FF',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
