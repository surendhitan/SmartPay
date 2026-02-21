import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Platform,
    KeyboardAvoidingView,
    Image
} from 'react-native';
import { ArrowLeft, User, Mail, Shield, Save, Phone } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { API_URL } from '../config';

interface PersonalInfoScreenProps {
    navigation: any;
    route: any;
}

export default function AdminPersonalInfoScreen({ navigation, route }: PersonalInfoScreenProps) {
    const userData = route.params?.user || {};
    const isUser = !userData.role || userData.role === 'user'; // Determine if it's a regular user

    const [fullName, setFullName] = useState(userData?.fullName || userData?.name || '');
    const [email, setEmail] = useState(userData?.email || '');
    const [phone, setPhone] = useState(userData?.phone || '');
    const [role, setRole] = useState(userData?.role || 'user');
    const [profilePicture, setProfilePicture] = useState(userData?.profilePicture || null);
    const [saving, setSaving] = useState(false);

    const pickImage = async (mode: 'camera' | 'gallery') => {
        try {
            let result;
            if (mode === 'camera') {
                const { status } = await ImagePicker.requestCameraPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('Permission Denied', 'Sorry, we need camera permissions to make this work!');
                    return;
                }
                result = await ImagePicker.launchCameraAsync({
                    mediaTypes: ImagePicker.MediaTypeOptions.Images,
                    allowsEditing: true,
                    aspect: [1, 1],
                    quality: 0.5,
                });
            } else {
                const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('Permission Denied', 'Sorry, we need gallery permissions to make this work!');
                    return;
                }
                result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ImagePicker.MediaTypeOptions.Images,
                    allowsEditing: true,
                    aspect: [1, 1],
                    quality: 0.5,
                });
            }

            if (!result.canceled && result.assets && result.assets.length > 0) {
                setProfilePicture(result.assets[0].uri);
            }
        } catch (error) {
            console.error('Error picking image:', error);
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const handlePhotoUpload = () => {
        Alert.alert(
            'Change Profile Photo',
            'Choose an option',
            [
                {
                    text: 'Take Photo',
                    onPress: () => pickImage('camera')
                },
                {
                    text: 'Choose from Gallery',
                    onPress: () => pickImage('gallery')
                },
                { text: 'Cancel', style: 'cancel' }
            ]
        );
    };

    const handleSave = async () => {
        if (!fullName || !email) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Error', 'Please enter a valid email address');
            return;
        }

        setSaving(true);
        try {
            const endpoint = isUser
                ? `${API_URL}/user/profile/${userData.id}` // User endpoint (to be implemented/verified)
                : `${API_URL}/admin/profile/${userData.id}`; // Admin endpoint

            console.log('ðŸ”— Saving profile to:', endpoint);

            // For now, let's mock the user update if the endpoint doesn't exist yet, 
            // or assume generic success for the demo if API fails with 404.
            // But we try to hit the API first.

            // Note: In a real app, ensure this endpoint exists. 
            // We'll use a generic body.
            const body = {
                fullName,
                email,
                phone,
                profilePicture
            };

            const response = await fetch(endpoint, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            // Fallback for demo if API is not fully ready for users
            // In a real scenario, we'd depend strictly on data.success
            if (data.success || response.ok) {
                Alert.alert(
                    'Success',
                    'Your information has been updated successfully!',
                    [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
            } else {
                Alert.alert('Error', data.message || 'Failed to update information');
            }

        } catch (error: any) {
            console.error('âŒ Error updating info:', error);
            Alert.alert('Error', 'Failed to update information. Please check your connection.');
        } finally {
            setSaving(false);
        }
    };

    // Styles for User (Light Mode) vs Admin (Dark Mode)
    // We'll use a simple toggle based on isUser
    const theme = {
        bg: isUser ? '#F5F5F5' : '#121212',
        cardBg: isUser ? '#FFFFFF' : '#1E1E1E',
        text: isUser ? '#333333' : '#FFFFFF',
        subText: isUser ? '#666666' : '#888888',
        border: isUser ? '#E0E0E0' : '#2A2A2A',
        inputBg: isUser ? '#F9F9F9' : '#1E1E1E',
        primary: '#6C63FF'
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: theme.bg }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* Header */}
            <View style={[styles.header, { backgroundColor: theme.cardBg }]}>
                <TouchableOpacity
                    style={[styles.backButton, { backgroundColor: isUser ? '#F0F0F0' : '#1E1E1E' }]}
                    onPress={() => navigation.goBack()}
                >
                    <ArrowLeft size={24} color={theme.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: theme.text }]}>Personal Information</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Profile Avatar */}
                <View style={styles.avatarSection}>
                    <View style={[styles.avatar, { backgroundColor: isUser ? '#2196F3' : '#E74C3C', overflow: 'hidden' }]}>
                        {profilePicture ? (
                            <Image source={{ uri: profilePicture }} style={styles.avatarImage} />
                        ) : (
                            <Text style={styles.avatarText}>
                                {fullName.charAt(0).toUpperCase() || 'U'}
                            </Text>
                        )}
                    </View>
                    <TouchableOpacity style={styles.changePhotoButton} onPress={handlePhotoUpload}>
                        <Text style={styles.changePhotoText}>ðŸ“· Change Photo</Text>
                    </TouchableOpacity>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Full Name */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.subText }]}>Full Name</Text>
                        <View style={[styles.inputWrapper, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                            <User size={20} color={theme.subText} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                value={fullName}
                                onChangeText={setFullName}
                                placeholder="Enter your full name"
                                placeholderTextColor={theme.subText}
                            />
                        </View>
                    </View>

                    {/* Email */}
                    <View style={styles.inputGroup}>
                        <Text style={[styles.label, { color: theme.subText }]}>Email Address</Text>
                        <View style={[styles.inputWrapper, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                            <Mail size={20} color={theme.subText} style={styles.inputIcon} />
                            <TextInput
                                style={[styles.input, { color: theme.text }]}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Enter your email"
                                placeholderTextColor={theme.subText}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                    </View>

                    {/* Phone (Visible for Users) */}
                    {isUser && (
                        <View style={styles.inputGroup}>
                            <Text style={[styles.label, { color: theme.subText }]}>Phone Number</Text>
                            <View style={[styles.inputWrapper, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                                <Phone size={20} color={theme.subText} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: theme.text }]}
                                    value={phone}
                                    onChangeText={setPhone}
                                    placeholder="Enter your phone number"
                                    placeholderTextColor={theme.subText}
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>
                    )}

                    {/* Role / Admin ID (Visible for Admins) */}
                    {!isUser && (
                        <>
                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: theme.subText }]}>Role</Text>
                                <View style={[styles.inputWrapper, styles.readOnly, { borderColor: theme.border }]}>
                                    <Shield size={20} color="#E74C3C" style={styles.inputIcon} />
                                    <TextInput
                                        style={[styles.input, styles.readOnlyText]}
                                        value={role.charAt(0).toUpperCase() + role.slice(1).replace('_', ' ')}
                                        editable={false}
                                    />
                                </View>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={[styles.label, { color: theme.subText }]}>Admin ID</Text>
                                <View style={[styles.inputWrapper, styles.readOnly, { borderColor: theme.border }]}>
                                    <TextInput
                                        style={[styles.input, styles.readOnlyText]}
                                        value={`SMTPAY${userData.id}`}
                                        editable={false}
                                    />
                                </View>
                            </View>
                        </>
                    )}
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                    onPress={handleSave}
                    disabled={saving}
                >
                    <Save size={20} color="#fff" />
                    <Text style={styles.saveButtonText}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        </KeyboardAvoidingView>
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
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
    },
    avatarSection: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        elevation: 4,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    changePhotoButton: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(108, 99, 255, 0.1)',
    },
    changePhotoText: {
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: '600',
    },
    form: {
        paddingHorizontal: 20,
    },
    inputGroup: {
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
    },
    readOnly: {
        backgroundColor: 'rgba(0,0,0,0.05)',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    readOnlyText: {
        color: '#888',
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#6C63FF',
        borderRadius: 12,
        marginTop: 10,
        elevation: 4,
        shadowColor: '#6C63FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    saveButtonDisabled: {
        opacity: 0.6,
    },
    saveButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
});
