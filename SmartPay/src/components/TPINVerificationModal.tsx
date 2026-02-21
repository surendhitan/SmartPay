import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    TextInput,
    ActivityIndicator,
    Animated,
} from 'react-native';
import { Lock, X, AlertCircle } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../config';

interface TPINVerificationModalProps {
    visible: boolean;
    onClose: () => void;
    onVerified: () => void;
    userId: number;
    amount?: number;
    recipient?: string;
}

export default function TPINVerificationModal({
    visible,
    onClose,
    onVerified,
    userId,
    amount,
    recipient,
}: TPINVerificationModalProps) {
    const [tpin, setTpin] = useState(['', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const inputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];

    const shakeAnim = useRef(new Animated.Value(0)).current;

    const handleTpinChange = (value: string, index: number) => {
        if (!/^\d*$/.test(value)) return; // Only allow digits

        const newTpin = [...tpin];
        newTpin[index] = value;
        setTpin(newTpin);
        setError('');

        // Auto-focus next input
        if (value && index < 3) {
            inputRefs[index + 1].current?.focus();
        }

        // Auto-verify when all 4 digits are entered
        if (index === 3 && value) {
            const fullTpin = [...newTpin.slice(0, 3), value].join('');
            handleVerify(fullTpin);
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && index > 0) {
            if (!tpin[index]) {
                inputRefs[index - 1].current?.focus();
            }
        }
    };

    const handleVerify = async (tpinValue?: string) => {
        const tpinString = tpinValue || tpin.join('');

        if (tpinString.length !== 4) {
            setError('Please enter a 4-digit TPIN');
            return;
        }

        try {
            setLoading(true);
            setError('');

            const response = await axios.post(`${API_URL}/user/tpin/verify`, {
                userId,
                tpin: tpinString,
            }, {
                timeout: 10000, // 10 second timeout
            });

            if (response.data.success) {
                onVerified();
                handleClose();
            }
        } catch (error: any) {
            console.error('TPIN verification error:', error);
            let errorMessage = 'Invalid TPIN. Please try again.';

            if (error.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. Please check your connection.';
            } else if (error.message === 'Network Error') {
                errorMessage = 'Cannot connect to server. Please check your connection.';
            } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
            }

            setError(errorMessage);

            // Shake animation for error
            Animated.sequence([
                Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
                Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
            ]).start();

            // Clear TPIN and refocus
            setTpin(['', '', '', '']);
            setTimeout(() => {
                inputRefs[0].current?.focus();
            }, 200);
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setTpin(['', '', '', '']);
        setError('');
        setLoading(false);
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={handleClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modalContainer}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.iconContainer}>
                            <Lock size={24} color="#6C63FF" />
                        </View>
                        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
                            <X size={24} color="#888" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <Text style={styles.title}>Enter Transaction PIN</Text>

                    {amount && (
                        <View style={styles.transactionInfo}>
                            <Text style={styles.amountLabel}>Amount</Text>
                            <Text style={styles.amount}>â‚¹{amount.toFixed(2)}</Text>
                            {recipient && (
                                <Text style={styles.recipient}>to {recipient}</Text>
                            )}
                        </View>
                    )}

                    <Text style={styles.subtitle}>
                        Please enter your 4-digit TPIN to confirm this transaction
                    </Text>

                    {/* TPIN Input */}
                    <Animated.View
                        style={[
                            styles.tpinContainer,
                            { transform: [{ translateX: shakeAnim }] }
                        ]}
                    >
                        {tpin.map((value, index) => (
                            <TextInput
                                key={index}
                                ref={inputRefs[index]}
                                style={[
                                    styles.tpinInput,
                                    value && styles.tpinInputFilled,
                                    error && styles.tpinInputError,
                                ]}
                                value={value}
                                onChangeText={(text) => handleTpinChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                secureTextEntry
                                selectTextOnFocus
                                editable={!loading}
                            />
                        ))}
                    </Animated.View>

                    {/* Error Message */}
                    {error && (
                        <View style={styles.errorContainer}>
                            <AlertCircle size={16} color="#E74C3C" />
                            <Text style={styles.errorText}>{error}</Text>
                        </View>
                    )}

                    {/* Verify Button */}
                    <TouchableOpacity
                        style={[
                            styles.verifyButton,
                            tpin.every(d => d) && !loading && styles.verifyButtonActive,
                        ]}
                        onPress={() => handleVerify()}
                        disabled={!tpin.every(d => d) || loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.verifyButtonText}>Verify & Continue</Text>
                        )}
                    </TouchableOpacity>

                    {/* Info */}
                    <Text style={styles.infoText}>
                        Don't have a TPIN? Set it up in Settings â†’ Preferences
                    </Text>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 400,
        backgroundColor: '#1E1E1E',
        borderRadius: 24,
        padding: 24,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#2A2A2A',
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 16,
    },
    transactionInfo: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    amountLabel: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    amount: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#6C63FF',
        marginBottom: 4,
    },
    recipient: {
        fontSize: 14,
        color: '#888',
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginBottom: 24,
        lineHeight: 20,
    },
    tpinContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 16,
    },
    tpinInput: {
        width: 56,
        height: 56,
        borderRadius: 12,
        backgroundColor: '#2A2A2A',
        borderWidth: 2,
        borderColor: '#333',
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
    },
    tpinInputFilled: {
        borderColor: '#6C63FF',
        backgroundColor: '#6C63FF10',
    },
    tpinInputError: {
        borderColor: '#E74C3C',
        backgroundColor: '#E74C3C10',
    },
    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#E74C3C20',
        padding: 12,
        borderRadius: 8,
        marginBottom: 16,
    },
    errorText: {
        flex: 1,
        fontSize: 12,
        color: '#E74C3C',
    },
    verifyButton: {
        height: 56,
        borderRadius: 16,
        backgroundColor: '#333',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    verifyButtonActive: {
        backgroundColor: '#6C63FF',
    },
    verifyButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    infoText: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
        lineHeight: 18,
    },
});
