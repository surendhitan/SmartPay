import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ActivityIndicator,
    Platform,
    Linking
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { ArrowLeft, QrCode, Zap, Image as ImageIcon, FlipHorizontal, Wallet } from 'lucide-react-native';
import { API_URL } from '../config';

interface ScanPayScreenProps {
    navigation: any;
    route: any;
}

export default function ScanPayScreen({ navigation, route }: ScanPayScreenProps) {
    const { userId } = route.params;

    // State
    const [permission, requestPermission] = useCameraPermissions();
    const hasPermission = permission?.granted;

    const [scanned, setScanned] = useState(false);
    const [scannedData, setScannedData] = useState<string | null>(null);
    const [facing, setFacing] = useState<'back' | 'front'>('back');
    const [isProcessing, setIsProcessing] = useState(false);
    const [walletBalance, setWalletBalance] = useState<number | null>(null);
    const [loadingBalance, setLoadingBalance] = useState(false);

    // Request camera permission on mount if not determined
    useEffect(() => {
        if (!permission) {
            requestPermission();
        }
    }, [permission]);

    // Fetch wallet balance
    const fetchWalletBalance = async () => {
        setLoadingBalance(true);
        try {
            const response = await fetch(`${API_URL}/user/profile/${userId}`);
            const data = await response.json();
            if (data.success && data.user) {
                setWalletBalance(parseFloat(data.user.balance) || 0);
            }
        } catch (error) {
            console.error('Error fetching wallet balance:', error);
        } finally {
            setLoadingBalance(false);
        }
    };

    // Handle barcode scan
    const handleBarCodeScanned = ({ type, data }: { type: string; data: string }) => {
        if (scanned || isProcessing) return;

        setScanned(true);
        setIsProcessing(true);

        // Extract UPI ID from QR code data
        const upiId = extractUpiId(data);

        if (upiId) {
            setScannedData(upiId);
            // Fetch wallet balance after successful scan
            fetchWalletBalance();
            setIsProcessing(false);
        } else {
            Alert.alert(
                'Invalid QR Code',
                'This QR code does not contain valid UPI payment information.',
                [
                    {
                        text: 'Scan Again',
                        onPress: () => {
                            setScanned(false);
                            setScannedData(null);
                            setIsProcessing(false);
                        }
                    }
                ]
            );
            setIsProcessing(false);
        }
    };

    // Extract UPI ID from QR code data
    const extractUpiId = (data: string): string | null => {
        try {
            // UPI QR codes typically follow format: upi://pay?pa=<UPI_ID>&...
            if (data.includes('upi://pay')) {
                const match = data.match(/pa=([^&]+)/);
                if (match && match[1]) {
                    return match[1];
                }
            }

            // Check if it's a direct UPI ID (format: username@bank) - Basic Regex
            // Accepting broader chars for UPI IDs including business ones
            if (data.match(/^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/)) {
                return data;
            }

            // For testing: accept any string as UPI ID if it looks reasonably like an ID or data
            return data;
        } catch (error) {
            console.error('Error extracting UPI ID:', error);
            return null;
        }
    };

    // Handle upload from gallery
    const handleUploadFromGallery = async () => {
        try {
            // Request media library permission
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'We need access to your gallery to upload QR codes.');
                return;
            }

            // Launch image picker
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: false,
                quality: 1,
            });

            if (!result.canceled && result.assets[0]) {
                Alert.alert(
                    'Not Supported in Expo Go',
                    'Scanning QR codes from the gallery requires a native development build. Please use the Camera for now.',
                    [{ text: 'OK' }]
                );
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to open gallery. Please try again.');
        }
    };

    // Handle scan again
    const handleScanAgain = () => {
        setScanned(false);
        setScannedData(null);
        setIsProcessing(false);
        setWalletBalance(null);
        setLoadingBalance(false);
    };

    // Handle proceed to pay
    const handleProceedToPay = () => {
        if (scannedData) {
            // Use navigation.navigate to the 'Payment' screen directly (Stack)
            // This ensures we push a new screen with the correct params and 'scan' mode
            navigation.navigate('Payment', {
                userId,
                recipientVpa: scannedData,
                mode: 'scan'
            });
        }
    };

    // Toggle camera facing
    const toggleCameraFacing = () => {
        setFacing(current => (current === 'back' ? 'front' : 'back'));
    };

    // Permission states
    if (hasPermission === null) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#6C63FF" />
                <Text style={styles.permissionText}>Requesting camera permission...</Text>
            </View>
        );
    }

    if (hasPermission === false) {
        return (
            <View style={styles.container}>
                <QrCode size={80} color="#888" />
                <Text style={styles.permissionText}>No access to camera</Text>
                <Text style={styles.permissionSubtext}>
                    Please grant camera permission in your device settings to scan QR codes.
                </Text>
                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={styles.secondaryButton}
                        onPress={() => navigation.goBack()}
                    >
                        <Text style={styles.secondaryButtonText}>Go Back</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={() => Linking.openSettings()}
                    >
                        <Text style={styles.primaryButtonText}>Open Settings</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ArrowLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Scan & Pay</Text>
                <TouchableOpacity
                    style={styles.iconButton}
                    onPress={toggleCameraFacing}
                >
                    <FlipHorizontal size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Camera or Result View */}
            {!scannedData ? (
                <View style={styles.cameraContainer}>
                    <CameraView
                        style={styles.camera}
                        facing={facing}
                        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                        barcodeScannerSettings={{
                            barcodeTypes: ['qr'],
                        }}
                    >
                        <View style={styles.overlay}>
                            <View style={styles.scanFrame}>
                                <View style={[styles.corner, styles.topLeft]} />
                                <View style={[styles.corner, styles.topRight]} />
                                <View style={[styles.corner, styles.bottomLeft]} />
                                <View style={[styles.corner, styles.bottomRight]} />
                            </View>
                        </View>
                    </CameraView>

                    {/* Instructions Overlay */}
                    <View style={styles.instructionContainer}>
                        <Text style={styles.instructionText}>
                            {isProcessing ? 'Processing...' : 'Align QR code within the frame'}
                        </Text>
                    </View>
                </View>
            ) : (
                <View style={styles.resultContainer}>
                    <View style={styles.resultView}>
                        <QrCode size={80} color="#6C63FF" />
                        <Text style={styles.resultTitle}>QR Code Detected</Text>
                        <Text style={styles.resultValue}>{scannedData}</Text>

                        {/* Wallet Balance Card */}
                        <View style={styles.balanceCard}>
                            <View style={styles.balanceHeader}>
                                <Wallet size={24} color="#6C63FF" />
                                <Text style={styles.balanceLabel}>Available Balance</Text>
                            </View>
                            {loadingBalance ? (
                                <ActivityIndicator size="small" color="#6C63FF" style={{ marginVertical: 10 }} />
                            ) : (
                                <Text style={styles.balanceAmount}>
                                    â‚¹{walletBalance !== null ? walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                                </Text>
                            )}
                            <Text style={styles.balanceSubtext}>Your SmartPay Wallet</Text>
                        </View>

                        <View style={styles.actionButtons}>
                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={handleScanAgain}
                            >
                                <Text style={styles.secondaryButtonText}>Scan Again</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={handleProceedToPay}
                            >
                                <Text style={styles.primaryButtonText}>Proceed to Pay</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

            {/* Footer - Gallery Upload Button */}
            {!scannedData && (
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={styles.galleryButton}
                        onPress={handleUploadFromGallery}
                    >
                        <ImageIcon size={24} color="#fff" />
                        <Text style={styles.galleryText}>Upload from Gallery</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000',
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        paddingTop: 50,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cameraContainer: {
        flex: 1,
        width: '100%',
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'transparent',
        justifyContent: 'center',
        alignItems: 'center',
    },
    scanFrame: {
        width: 250,
        height: 250,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderColor: '#6C63FF',
    },
    topLeft: {
        top: 0,
        left: 0,
        borderTopWidth: 4,
        borderLeftWidth: 4,
        borderTopLeftRadius: 8,
    },
    topRight: {
        top: 0,
        right: 0,
        borderTopWidth: 4,
        borderRightWidth: 4,
        borderTopRightRadius: 8,
    },
    bottomLeft: {
        bottom: 0,
        left: 0,
        borderBottomWidth: 4,
        borderLeftWidth: 4,
        borderBottomLeftRadius: 8,
    },
    bottomRight: {
        bottom: 0,
        right: 0,
        borderBottomWidth: 4,
        borderRightWidth: 4,
        borderBottomRightRadius: 8,
    },
    instructionContainer: {
        position: 'absolute',
        bottom: 140,
        alignSelf: 'center',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 20,
    },
    instructionText: {
        color: '#fff',
        fontSize: 14,
        textAlign: 'center',
    },
    resultContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    resultView: {
        width: '90%',
        padding: 30,
        backgroundColor: '#1E1E1E',
        borderRadius: 20,
        alignItems: 'center',
        elevation: 5,
    },
    resultTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 20,
        marginBottom: 10,
    },
    resultValue: {
        fontSize: 16,
        color: '#6C63FF',
        marginBottom: 30,
        textAlign: 'center',
    },
    actionButtons: {
        width: '100%',
        gap: 12,
    },
    primaryButton: {
        backgroundColor: '#6C63FF',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    secondaryButton: {
        backgroundColor: '#2A2A2A',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    secondaryButtonText: {
        color: '#ccc',
        fontSize: 16,
        fontWeight: '600',
    },
    footer: {
        position: 'absolute',
        bottom: 40,
        alignSelf: 'center',
    },
    galleryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(108, 99, 255, 0.9)',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 25,
        gap: 10,
        elevation: 5,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    galleryText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    permissionText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 20,
        textAlign: 'center',
    },
    permissionSubtext: {
        color: '#888',
        fontSize: 14,
        marginTop: 10,
        textAlign: 'center',
        paddingHorizontal: 40,
    },
    balanceCard: {
        width: '100%',
        backgroundColor: '#F8F9FF',
        borderRadius: 16,
        padding: 20,
        marginTop: 24,
        marginBottom: 24,
        borderWidth: 2,
        borderColor: '#6C63FF20',
    },
    balanceHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        gap: 8,
    },
    balanceLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
    },
    balanceAmount: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#6C63FF',
        marginVertical: 8,
    },
    balanceSubtext: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
});
