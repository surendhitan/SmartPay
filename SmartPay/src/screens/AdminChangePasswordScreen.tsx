import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { ArrowLeft, Lock, Eye, EyeOff, Save, Shield } from 'lucide-react-native';
import { API_URL } from '../config';

interface AdminChangePasswordScreenProps {
    navigation: any;
    route: any;
}

export default function AdminChangePasswordScreen({ navigation, route }: AdminChangePasswordScreenProps) {
    const admin = route.params?.user || {};

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleChangePassword = async () => {
        // Validation
        if (!oldPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (newPassword.length < 6) {
            Alert.alert('Error', 'New password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Error', 'New password and confirm password do not match');
            return;
        }

        if (oldPassword === newPassword) {
            Alert.alert('Error', 'New password must be different from old password');
            return;
        }

        setSaving(true);
        try {
            console.log('ðŸ”— Changing password for admin:', admin.id);

            const response = await fetch(`${API_URL}/admin/change-password/${admin.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    oldPassword,
                    newPassword
                })
            });

            const data = await response.json();
            console.log('ðŸ“Š Change password response:', data);

            if (data.success) {
                Alert.alert(
                    'Success',
                    'Your password has been changed successfully!',
                    [
                        {
                            text: 'OK',
                            onPress: () => navigation.goBack()
                        }
                    ]
                );
            } else {
                Alert.alert('Error', data.message || 'Failed to change password');
            }
        } catch (error: any) {
            console.error('âŒ Error changing password:', error);
            Alert.alert('Error', 'Failed to change password. Please try again.');
        } finally {
            setSaving(false);
        }
    };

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
                <Text style={styles.headerTitle}>Change Password</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Security Icon */}
                <View style={styles.iconSection}>
                    <View style={styles.iconCircle}>
                        <Shield size={48} color="#6C63FF" />
                    </View>
                    <Text style={styles.iconTitle}>Update Your Password</Text>
                    <Text style={styles.iconSubtitle}>
                        Choose a strong password to keep your account secure
                    </Text>
                </View>

                {/* Form */}
                <View style={styles.form}>
                    {/* Old Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Current Password</Text>
                        <View style={styles.inputWrapper}>
                            <Lock size={20} color="#888" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                value={oldPassword}
                                onChangeText={setOldPassword}
                                placeholder="Enter current password"
                                placeholderTextColor="#666"
                                secureTextEntry={!showOldPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                onPress={() => setShowOldPassword(!showOldPassword)}
                                style={styles.eyeIcon}
                            >
                                {showOldPassword ? (
                                    <EyeOff size={20} color="#888" />
                                ) : (
                                    <Eye size={20} color="#888" />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* New Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>New Password</Text>
                        <View style={styles.inputWrapper}>
                            <Lock size={20} color="#888" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                value={newPassword}
                                onChangeText={setNewPassword}
                                placeholder="Enter new password"
                                placeholderTextColor="#666"
                                secureTextEntry={!showNewPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                onPress={() => setShowNewPassword(!showNewPassword)}
                                style={styles.eyeIcon}
                            >
                                {showNewPassword ? (
                                    <EyeOff size={20} color="#888" />
                                ) : (
                                    <Eye size={20} color="#888" />
                                )}
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.helperText}>Minimum 6 characters</Text>
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Confirm New Password</Text>
                        <View style={styles.inputWrapper}>
                            <Lock size={20} color="#888" style={styles.inputIcon} />
                            <TextInput
                                style={styles.input}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                placeholder="Re-enter new password"
                                placeholderTextColor="#666"
                                secureTextEntry={!showConfirmPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                style={styles.eyeIcon}
                            >
                                {showConfirmPassword ? (
                                    <EyeOff size={20} color="#888" />
                                ) : (
                                    <Eye size={20} color="#888" />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Password Requirements */}
                <View style={styles.requirementsCard}>
                    <Text style={styles.requirementsTitle}>ðŸ” Password Requirements</Text>
                    <View style={styles.requirement}>
                        <Text style={styles.requirementBullet}>â€¢</Text>
                        <Text style={styles.requirementText}>At least 6 characters long</Text>
                    </View>
                    <View style={styles.requirement}>
                        <Text style={styles.requirementBullet}>â€¢</Text>
                        <Text style={styles.requirementText}>Different from current password</Text>
                    </View>
                    <View style={styles.requirement}>
                        <Text style={styles.requirementBullet}>â€¢</Text>
                        <Text style={styles.requirementText}>Use a mix of letters and numbers (recommended)</Text>
                    </View>
                </View>

                {/* Save Button */}
                <TouchableOpacity
                    style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                    onPress={handleChangePassword}
                    disabled={saving}
                >
                    <Save size={20} color="#fff" />
                    <Text style={styles.saveButtonText}>
                        {saving ? 'Updating...' : 'Update Password'}
                    </Text>
                </TouchableOpacity>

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
    },
    iconSection: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    iconTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    iconSubtitle: {
        fontSize: 14,
        color: '#888',
        textAlign: 'center',
        paddingHorizontal: 40,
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
        color: '#fff',
        marginBottom: 8,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: '#2A2A2A',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#fff',
    },
    eyeIcon: {
        padding: 4,
    },
    helperText: {
        fontSize: 12,
        color: '#666',
        marginTop: 6,
        marginLeft: 4,
    },
    requirementsCard: {
        margin: 20,
        padding: 16,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#6C63FF',
    },
    requirementsTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    requirement: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    requirementBullet: {
        fontSize: 14,
        color: '#6C63FF',
        marginRight: 8,
        marginTop: 2,
    },
    requirementText: {
        flex: 1,
        fontSize: 13,
        color: '#888',
        lineHeight: 20,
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
