import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
    TextInput,
} from 'react-native';
import { Search, User, Mail, Smartphone, DollarSign, MoreVertical } from 'lucide-react-native';
import { API_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';
import { useTranslation } from '../hooks/useTranslation';

interface AdminUsersScreenProps {
    navigation: any;
    route: any;
}

export default function AdminUsersScreen({ navigation, route }: AdminUsersScreenProps) {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [users, setUsers] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { t: searchPlaceholder } = useTranslation('Search users...');

    const fetchUsers = async () => {
        try {
            console.log('ðŸ”— Fetching users from:', `${API_URL}/admin/users`);

            const response = await fetch(`${API_URL}/admin/users`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            console.log('ðŸ“¡ Response status:', response.status);

            const data = await response.json();
            console.log('ðŸ‘¥ Users response:', JSON.stringify(data, null, 2));

            if (response.ok && data.success && data.users) {
                console.log(`âœ… Successfully fetched ${data.users.length} users`);
                setUsers(data.users);
            } else {
                console.error('âŒ Failed to fetch users:', data.message || 'Unknown error');
                setUsers([]);
            }
        } catch (error: any) {
            console.error('âŒ Error fetching users:', error);
            console.error('Error details:', {
                message: error.message,
                name: error.name,
                stack: error.stack
            });
            setUsers([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchUsers();
    };

    const filteredUsers = users.filter((user) => {
        const searchLower = searchQuery.toLowerCase();
        return (
            (user.name && user.name.toLowerCase().includes(searchLower)) ||
            (user.email && user.email.toLowerCase().includes(searchLower)) ||
            (user.vpa && user.vpa.toLowerCase().includes(searchLower))
        );
    });

    const totalBalance = users.reduce((sum, user) => sum + (parseFloat(user.balance) || 0), 0);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TranslatedText text="Users" style={styles.headerTitle} />
                <View style={styles.headerStats}>
                    <Text style={styles.headerStatsText}>
                        {users.length} <TranslatedText text="Total Users" />
                    </Text>
                </View>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
                <Search size={20} color="#888" style={styles.searchIcon} />
                <TextInput
                    style={styles.searchInput}
                    placeholder={searchPlaceholder}
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
            </View>

            {/* Summary Card */}
            <View style={styles.summaryCard}>
                <View style={styles.summaryItem}>
                    <User size={20} color="#6C63FF" />
                    <View style={styles.summaryText}>
                        <Text style={styles.summaryValue}>{users.length}</Text>
                        <TranslatedText text="Total Users" style={styles.summaryLabel} />
                    </View>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                    <DollarSign size={20} color="#2ECC71" />
                    <View style={styles.summaryText}>
                        <Text style={styles.summaryValue}>₹{totalBalance.toLocaleString('en-IN')}</Text>
                        <TranslatedText text="Total Balance" style={styles.summaryLabel} />
                    </View>
                </View>
            </View>

            {/* Users List */}
            <ScrollView
                style={styles.usersList}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {filteredUsers.map((user) => (
                    <View key={user.id} style={styles.userCard}>
                        <View style={styles.userAvatar}>
                            <Text style={styles.userAvatarText}>
                                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                            </Text>
                        </View>

                        <View style={styles.userInfo}>
                            <Text style={styles.userName}>{user.name || 'Unknown User'}</Text>
                            <View style={styles.userDetail}>
                                <Mail size={12} color="#888" />
                                <Text style={styles.userDetailText}>{user.email || 'No email'}</Text>
                            </View>
                            <View style={styles.userDetail}>
                                <Smartphone size={12} color="#888" />
                                <Text style={styles.userDetailText}>{user.vpa || 'No VPA'}</Text>
                            </View>
                        </View>

                        <View style={styles.userRight}>
                            <Text style={styles.userBalance}>
                                â‚¹{(parseFloat(user.balance) || 0).toLocaleString('en-IN')}
                            </Text>
                            <View style={[styles.statusBadge, { backgroundColor: '#2ECC7120' }]}>
                                <Text style={[styles.statusText, { color: '#2ECC71' }]}>
                                    <TranslatedText text={user.status === 'active' ? 'Active' : 'Inactive'} />
                                </Text>
                            </View>
                        </View>

                        <TouchableOpacity style={styles.moreButton}>
                            <MoreVertical size={20} color="#888" />
                        </TouchableOpacity>
                    </View>
                ))}

                {filteredUsers.length === 0 && (
                    <View style={styles.emptyContainer}>
                        <TranslatedText text="No users found" style={styles.emptyText} />
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#121212',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#121212',
    },
    header: {
        padding: 20,
        paddingTop: 40,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 8,
    },
    headerStats: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerStatsText: {
        fontSize: 14,
        color: '#888',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        marginHorizontal: 20,
        marginBottom: 20,
        paddingHorizontal: 16,
        borderRadius: 12,
        height: 50,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        color: '#fff',
    },
    summaryCard: {
        flexDirection: 'row',
        backgroundColor: '#1E1E1E',
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
    },
    summaryItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    summaryText: {
        flex: 1,
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    summaryLabel: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    summaryDivider: {
        width: 1,
        backgroundColor: '#2A2A2A',
        marginHorizontal: 16,
    },
    usersList: {
        flex: 1,
        paddingHorizontal: 20,
    },
    userCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
    },
    userAvatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#6C63FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    userAvatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    userInfo: {
        flex: 1,
        marginLeft: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    userDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    userDetailText: {
        fontSize: 12,
        color: '#888',
    },
    userRight: {
        alignItems: 'flex-end',
        marginRight: 12,
    },
    userBalance: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 6,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 11,
        fontWeight: '600',
    },
    moreButton: {
        padding: 4,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#888',
    },
});
