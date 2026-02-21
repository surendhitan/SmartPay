import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Alert,
    ActivityIndicator,
    Animated,
} from 'react-native';
import { Lock, Eye, EyeOff, CheckCircle, ArrowLeft } from 'lucide-react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';

interface GenerateTPINScreenProps {
    navigation: any;
    route: any;
}

export default function GenerateTPINScreen({ navigation, route }: GenerateTPINScreenProps) {
    const { userId } = route.params || {};
    const [currentUserId, setCurrentUserId] = useState(userId);
    const [step, setStep] = useState<'check' | 'create' | 'confirm' | 'success'>('check');
    const [tpin, setTpin] = useState(['', '', '', '']);
    const [confirmTpin, setConfirmTpin] = useState(['', '', '', '']);
    const [showTpin, setShowTpin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [hasExistingTpin, setHasExistingTpin] = useState(false);

    const inputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];

    const confirmInputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];

    const scaleAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const initialize = async () => {
            let id = userId;
            if (!id) {
                try {
                    const storedId = await AsyncStorage.getItem('userId');
                    if (storedId) {
                        id = storedId;
                        setCurrentUserId(storedId);
                        console.log('Recovered userId from storage:', id);
                    }
                } catch (e) {
                    console.error('Failed to get userId from storage');
                }
            }

            if (!id) {
                Alert.alert('Error', 'User ID not found. Please login again.', [
                    { text: 'OK', onPress: () => navigation.replace('Login') }
                ]);
                return;
            }

            checkExistingTpin(id);
        };
        initialize();
    }, []);

    const checkExistingTpin = async (id: any) => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/user/tpin/check/${id}`, {
                timeout: 5000,
            });
            setHasExistingTpin(response.data.hasTpin);
            setStep('create');
        } catch (error: any) {
            console.log('Could not check existing TPIN, proceeding anyway');
            // If we can't check, assume no existing TPIN and let user proceed
            setHasExistingTpin(false);
            setStep('create');
        } finally {
            setLoading(false);
        }
    };

    const handleTpinChange = (value: string, index: number, isConfirm: boolean = false) => {
        if (!/^\d*$/.test(value)) return; // Only allow digits

        const newTpin = isConfirm ? [...confirmTpin] : [...tpin];
        newTpin[index] = value;

        if (isConfirm) {
            setConfirmTpin(newTpin);
        } else {
            setTpin(newTpin);
        }

        // Auto-focus next input
        if (value && index < 3) {
            const refs = isConfirm ? confirmInputRefs : inputRefs;
            refs[index + 1].current?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number, isConfirm: boolean = false) => {
        if (e.nativeEvent.key === 'Backspace' && index > 0) {
            const currentValue = isConfirm ? confirmTpin[index] : tpin[index];
            if (!currentValue) {
                const refs = isConfirm ? confirmInputRefs : inputRefs;
                refs[index - 1].current?.focus();
            }
        }
    };

    const handleCreateTpin = () => {
        const tpinString = tpin.join('');
        if (tpinString.length !== 4) {
            Alert.alert('Error', 'Please enter a 4-digit TPIN');
            return;
        }

        setStep('confirm');
        setTimeout(() => {
            confirmInputRefs[0].current?.focus();
        }, 300);
    };

    const handleConfirmTpin = async () => {
        const tpinString = tpin.join('');
        const confirmTpinString = confirmTpin.join('');

        if (confirmTpinString.length !== 4) {
            Alert.alert('Error', 'Please enter a 4-digit TPIN');
            return;
        }

        if (tpinString !== confirmTpinString) {
            Alert.alert('Error', 'TPINs do not match. Please try again.');
            setConfirmTpin(['', '', '', '']);
            confirmInputRefs[0].current?.focus();
            return;
        }

        try {
            setLoading(true);
            await axios.post(`${API_URL}/user/tpin/set`, {
                userId: currentUserId,
                tpin: tpinString,
            }, {
                timeout: 10000, // 10 second timeout
            });

            setStep('success');
            Animated.spring(scaleAnim, {
                toValue: 1,
                tension: 50,
                friction: 7,
                useNativeDriver: true,
            }).start();

            setTimeout(() => {
                if (route.params?.fromLogin) {
                    navigation.replace('MainTabs', {
                        screen: 'Home',
                        params: { userId }
                    });
                } else {
                    navigation.goBack();
                }
            }, 2000);
        } catch (error: any) {
            console.error('Error setting TPIN:', error);
            let errorMessage = 'Failed to set TPIN. Please try again.';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. Please check your connection and try again.';
            } else if (error.message === 'Network Error') {
                errorMessage = 'Network error. Please check if the backend server is running.';
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }

            Alert.alert('Error', errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const renderTPINInputs = (values: string[], refs: any[], isConfirm: boolean = false) => (
        <View style={styles.tpinContainer}>
            {values.map((value, index) => (
                <TextInput
                    key={index}
                    ref={refs[index]}
                    style={[styles.tpinInput, value && styles.tpinInputFilled]}
                    value={value}
                    onChangeText={(text) => handleTpinChange(text, index, isConfirm)}
                    onKeyPress={(e) => handleKeyPress(e, index, isConfirm)}
                    keyboardType="number-pad"
                    maxLength={1}
                    secureTextEntry={!showTpin}
                    selectTextOnFocus
                />
            ))}
        </View>
    );

    if (loading && step === 'check') {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
                <Text style={styles.loadingText}>Checking TPIN status...</Text>
            </View>
        );
    }

    if (step === 'success') {
        return (
            <View style={styles.successContainer}>
                <Animated.View style={[styles.successIcon, { transform: [{ scale: scaleAnim }] }]}>
                    <CheckCircle size={80} color="#4CAF50" />
                </Animated.View>
                <Text style={styles.successTitle}>TPIN {hasExistingTpin ? 'Updated' : 'Created'} Successfully!</Text>
                <Text style={styles.successSubtitle}>
                    Your transaction PIN has been {hasExistingTpin ? 'updated' : 'set up'} securely
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {step === 'create' ? 'Create TPIN' : 'Confirm TPIN'}
                </Text>
                <View style={{ width: 24 }} />
            </View>

            {/* Content */}
            <View style={styles.content}>
                <View style={styles.iconContainer}>
                    <Lock size={48} color="#6C63FF" />
                </View>

                <Text style={styles.title}>
                    {step === 'create' ? 'Set Your Transaction PIN' : 'Confirm Your TPIN'}
                </Text>
                <Text style={styles.subtitle}>
                    {step === 'create'
                        ? hasExistingTpin
                            ? 'Enter a new 4-digit PIN to update your TPIN'
                            : 'Enter a 4-digit PIN to secure your transactions'
                        : 'Re-enter your 4-digit PIN to confirm'}
                </Text>

                {step === 'create' ? (
                    <>
                        {renderTPINInputs(tpin, inputRefs)}

                        <TouchableOpacity
                            style={styles.showButton}
                            onPress={() => setShowTpin(!showTpin)}
                        >
                            {showTpin ? (
                                <EyeOff size={20} color="#888" />
                            ) : (
                                <Eye size={20} color="#888" />
                            )}
                            <Text style={styles.showButtonText}>
                                {showTpin ? 'Hide' : 'Show'} TPIN
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.continueButton,
                                tpin.every(d => d) && styles.continueButtonActive,
                            ]}
                            onPress={handleCreateTpin}
                            disabled={!tpin.every(d => d)}
                        >
                            <Text style={styles.continueButtonText}>Continue</Text>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        {renderTPINInputs(confirmTpin, confirmInputRefs, true)}

                        <TouchableOpacity
                            style={styles.showButton}
                            onPress={() => setShowTpin(!showTpin)}
                        >
                            {showTpin ? (
                                <EyeOff size={20} color="#888" />
                            ) : (
                                <Eye size={20} color="#888" />
                            )}
                            <Text style={styles.showButtonText}>
                                {showTpin ? 'Hide' : 'Show'} TPIN
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.continueButton,
                                confirmTpin.every(d => d) && styles.continueButtonActive,
                            ]}
                            onPress={handleConfirmTpin}
                            disabled={!confirmTpin.every(d => d) || loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.continueButtonText}>Confirm TPIN</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.backToCreateButton}
                            onPress={() => {
                                setStep('create');
                                setConfirmTpin(['', '', '', '']);
                            }}
                        >
                            <Text style={styles.backToCreateText}>Change TPIN</Text>
                        </TouchableOpacity>
                    </>
                )}

                {/* Security Info */}
                <View style={styles.infoBox}>
                    <Lock size={16} color="#6C63FF" />
                    <Text style={styles.infoText}>
                        Your TPIN will be required for all transactions to ensure security
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1E1E1E',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#888',
    },
    successContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 20,
    },
    successIcon: {
        marginBottom: 24,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
        textAlign: 'center',
    },
    successSubtitle: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 40,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#2C2C2C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#fff',
    },
    content: {
        flex: 1,
        padding: 20,
        alignItems: 'center',
    },
    iconContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 32,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#888',
        textAlign: 'center',
        marginBottom: 40,
        paddingHorizontal: 20,
    },
    tpinContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 24,
    },
    tpinInput: {
        width: 60,
        height: 60,
        borderRadius: 12,
        backgroundColor: '#2C2C2C',
        borderWidth: 2,
        borderColor: '#3A3A3A',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    tpinInputFilled: {
        borderColor: '#6C63FF',
        backgroundColor: '#6C63FF10',
    },
    showButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 32,
    },
    showButtonText: {
        fontSize: 14,
        color: '#888',
    },
    continueButton: {
        width: '100%',
        height: 56,
        borderRadius: 16,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    continueButtonActive: {
        backgroundColor: '#6C63FF',
    },
    continueButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    backToCreateButton: {
        padding: 12,
    },
    backToCreateText: {
        fontSize: 14,
        color: '#6C63FF',
        fontWeight: '600',
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        backgroundColor: '#6C63FF10',
        borderRadius: 12,
        marginTop: 'auto',
        marginBottom: 20,
    },
    infoText: {
        flex: 1,
        fontSize: 12,
        color: '#888',
        lineHeight: 18,
    },
});
