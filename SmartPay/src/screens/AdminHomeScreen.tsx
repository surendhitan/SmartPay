import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { Users, TrendingUp, DollarSign, Activity, ArrowUpRight, ArrowDownLeft } from 'lucide-react-native';
import { API_URL } from '../config';

interface AdminHomeScreenProps {
    navigation: any;
    route: any;
}

import { useTheme } from '../context/ThemeContext';
import { TranslatedText } from '../components/TranslatedText';

export default function AdminHomeScreen({ navigation, route }: AdminHomeScreenProps) {
    const { colors, isDark } = useTheme();
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const admin = route.params?.user || {};

    const fetchAdminStats = async () => {
        try {
            console.log('ðŸ”— Fetching admin stats from:', `${API_URL}/admin/stats`);

            const response = await fetch(`${API_URL}/admin/stats`);
            const data = await response.json();

            console.log('ðŸ“Š Admin stats response:', data);

            if (data.success) {
                setStats(data.stats);
            } else {
                console.error('Failed to fetch admin stats:', data.message);
                // Fallback to empty stats
                setStats({
                    totalUsers: 0,
                    activeUsers: 0,
                    totalTransactions: 0,
                    todayTransactions: 0,
                    totalVolume: 0,
                    todayVolume: 0,
                    growth: 0,
                    recentActivity: []
                });
            }
        } catch (error) {
            console.error('âŒ Error fetching admin stats:', error);
            // Fallback to empty stats
            setStats({
                totalUsers: 0,
                activeUsers: 0,
                totalTransactions: 0,
                todayTransactions: 0,
                totalVolume: 0,
                todayVolume: 0,
                growth: 0,
                recentActivity: []
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchAdminStats();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchAdminStats();
    };

    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <View>
                    <TranslatedText text="Admin Dashboard" style={[styles.greeting, { color: colors.textSecondary }]} />
                    <Text style={[styles.userName, { color: colors.text }]}>Welcome, {admin?.fullName || admin?.name || 'Admin'}</Text>
                </View>
                <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                    <Text style={styles.avatarText}>A</Text>
                </View>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#6C63FF' }]}
                    onPress={() => navigation.navigate('Users')}
                >
                    <Users size={24} color="#fff" />
                    <Text style={styles.statValue}>{stats?.totalUsers || 0}</Text>
                    <TranslatedText text="Total Users" style={styles.statLabel} />
                    <Text style={styles.statSubtext}>
                        {stats?.activeUsers || 0} <TranslatedText text="active" />
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#2ECC71' }]}
                    onPress={() => navigation.navigate('Transactions')}
                >
                    <Activity size={24} color="#fff" />
                    <Text style={styles.statValue}>{stats?.totalTransactions || 0}</Text>
                    <TranslatedText text="Transactions" style={styles.statLabel} />
                    <Text style={styles.statSubtext}>
                        {stats?.todayTransactions || 0} <TranslatedText text="today" />
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#E74C3C' }]}
                    onPress={() => navigation.navigate('AdminReportsAnalytics', { user: admin })}
                >
                    <DollarSign size={24} color="#fff" />
                    <Text style={styles.statValue}>₹{(stats?.totalVolume || 0).toLocaleString('en-IN')}</Text>
                    <TranslatedText text="Total Volume" style={styles.statLabel} />
                    <Text style={styles.statSubtext}>
                        ₹{(stats?.todayVolume || 0).toLocaleString('en-IN')} <TranslatedText text="today" />
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.statCard, { backgroundColor: '#F39C12' }]}
                    onPress={() => navigation.navigate('AdminReportsAnalytics', { user: admin })}
                >
                    <TrendingUp size={24} color="#fff" />
                    <Text style={styles.statValue}>
                        {stats?.growth >= 0 ? '+' : ''}{stats?.growth || 0}%
                    </Text>
                    <TranslatedText text="Growth" style={styles.statLabel} />
                    <TranslatedText text="vs last month" style={styles.statSubtext} />
                </TouchableOpacity>
            </View>

            {/* Quick Actions */}
            <View style={styles.section}>
                <TranslatedText text="Quick Actions" style={[styles.sectionTitle, { color: colors.text }]} />
                <View style={styles.actionsGrid}>
                    <TouchableOpacity
                        style={[styles.actionCard, { backgroundColor: colors.card }]}
                        onPress={() => navigation.navigate('Users')}
                    >
                        <Users size={28} color={colors.primary} />
                        <TranslatedText text="Manage Users" style={[styles.actionText, { color: colors.text }]} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.actionCard, { backgroundColor: colors.card }]}
                        onPress={() => navigation.navigate('Transactions')}
                    >
                        <Activity size={28} color="#2ECC71" />
                        <TranslatedText text="View Transactions" style={[styles.actionText, { color: colors.text }]} />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Recent Activity */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <TranslatedText text="Recent Activity" style={[styles.sectionTitle, { color: colors.text }]} />
                    <TouchableOpacity onPress={() => navigation.navigate('Transactions')}>
                        <TranslatedText text="See All" style={[styles.seeAll, { color: colors.primary }]} />
                    </TouchableOpacity>
                </View>

                {stats?.recentActivity?.map((activity: any) => (
                    <View key={activity.id} style={[styles.activityItem, { backgroundColor: colors.card }]}>
                        <View
                            style={[
                                styles.activityIcon,
                                { backgroundColor: activity.type === 'income' ? '#2ECC7120' : '#E74C3C20' },
                            ]}
                        >
                            {activity.type === 'income' ? (
                                <ArrowDownLeft size={20} color="#2ECC71" />
                            ) : (
                                <ArrowUpRight size={20} color="#E74C3C" />
                            )}
                        </View>
                        <View style={styles.activityDetails}>
                            <Text style={[styles.activityUser, { color: colors.text }]}>{activity.user}</Text>
                            <Text style={[styles.activityAction, { color: colors.textSecondary }]}>{activity.action}</Text>
                        </View>
                        <Text style={[styles.activityTime, { color: colors.textTertiary }]}>{activity.time}</Text>
                    </View>
                ))}
            </View>
        </ScrollView>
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
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        paddingTop: 40,
    },
    greeting: {
        fontSize: 14,
        color: '#888',
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 4,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#E74C3C',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 20,
        gap: 16,
    },
    statCard: {
        width: '47%',
        padding: 20,
        borderRadius: 16,
        marginBottom: 8,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 12,
    },
    statLabel: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.9,
        marginTop: 4,
    },
    statSubtext: {
        fontSize: 12,
        color: '#fff',
        opacity: 0.7,
        marginTop: 4,
    },
    section: {
        padding: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    seeAll: {
        fontSize: 14,
        color: '#6C63FF',
    },
    actionsGrid: {
        flexDirection: 'row',
        gap: 16,
    },
    actionCard: {
        flex: 1,
        backgroundColor: '#1E1E1E',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        gap: 12,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        textAlign: 'center',
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },
    activityIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    activityDetails: {
        flex: 1,
        marginLeft: 12,
    },
    activityUser: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
    activityAction: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    activityTime: {
        fontSize: 12,
        color: '#666',
    },
});
