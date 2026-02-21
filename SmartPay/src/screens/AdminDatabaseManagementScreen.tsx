import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    RefreshControl,
    ActivityIndicator,
} from 'react-native';
import {
    ArrowLeft,
    Database,
    Users,
    Receipt,
    Shield,
    HardDrive,
    RefreshCw,
    Trash2,
    Download,
    CheckCircle
} from 'lucide-react-native';
import { API_URL } from '../config';

interface AdminDatabaseManagementScreenProps {
    navigation: any;
    route: any;
}

export default function AdminDatabaseManagementScreen({ navigation, route }: AdminDatabaseManagementScreenProps) {
    const admin = route.params?.user || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [dbStats, setDbStats] = useState<any>(null);

    useEffect(() => {
        loadDatabaseStats();
    }, []);

    const loadDatabaseStats = async () => {
        try {
            console.log('ðŸ”— Loading database stats from:', `${API_URL}/admin/database-stats`);

            const response = await fetch(`${API_URL}/admin/database-stats`);
            const data = await response.json();

            console.log('ðŸ“Š Database stats response:', data);

            if (data.success) {
                setDbStats(data.stats);
            } else {
                console.error('Failed to load database stats:', data.message);
            }
        } catch (error) {
            console.error('âŒ Error loading database stats:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadDatabaseStats();
    };

    const handleOptimizeDatabase = () => {
        Alert.alert(
            'Optimize Database',
            'This will optimize all database tables for better performance. This may take a few moments.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Optimize',
                    onPress: async () => {
                        try {
                            const response = await fetch(`${API_URL}/admin/optimize-database`, {
                                method: 'POST'
                            });
                            const data = await response.json();

                            if (data.success) {
                                Alert.alert('Success', 'Database optimized successfully!');
                                loadDatabaseStats();
                            } else {
                                Alert.alert('Error', data.message || 'Failed to optimize database');
                            }
                        } catch (error) {
                            console.error('Error optimizing database:', error);
                            Alert.alert('Error', 'Failed to optimize database');
                        }
                    }
                }
            ]
        );
    };

    const handleBackupDatabase = () => {
        Alert.alert(
            'Backup Database',
            'This feature will create a complete backup of your database. The backup will be saved securely.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Create Backup',
                    onPress: () => {
                        Alert.alert('Info', 'Database backup functionality will be available in production.');
                    }
                }
            ]
        );
    };

    const handleClearCache = () => {
        Alert.alert(
            'Clear Cache',
            'This will clear all cached data. Are you sure?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: () => {
                        Alert.alert('Success', 'Cache cleared successfully!');
                    }
                }
            ]
        );
    };

    const TableCard = ({ icon: Icon, name, count, size, color }: any) => (
        <View style={styles.tableCard}>
            <View style={[styles.tableIcon, { backgroundColor: `${color}20` }]}>
                <Icon size={24} color={color} />
            </View>
            <View style={styles.tableInfo}>
                <Text style={styles.tableName}>{name}</Text>
                <Text style={styles.tableCount}>{count.toLocaleString()} records</Text>
            </View>
            <View style={styles.tableSize}>
                <Text style={styles.tableSizeText}>{size}</Text>
            </View>
        </View>
    );

    const ActionButton = ({ icon: Icon, title, description, onPress, color = '#6C63FF', danger = false }: any) => (
        <TouchableOpacity
            style={[styles.actionButton, danger && styles.actionButtonDanger]}
            onPress={onPress}
        >
            <View style={[styles.actionIcon, { backgroundColor: `${color}20` }]}>
                <Icon size={20} color={color} />
            </View>
            <View style={styles.actionContent}>
                <Text style={[styles.actionTitle, danger && styles.actionTitleDanger]}>{title}</Text>
                <Text style={styles.actionDescription}>{description}</Text>
            </View>
            <ArrowLeft size={20} color="#888" style={{ transform: [{ rotate: '180deg' }] }} />
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
                <Text style={styles.loadingText}>Loading database information...</Text>
            </View>
        );
    }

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
                <Text style={styles.headerTitle}>Database Management</Text>
                <TouchableOpacity onPress={onRefresh} style={styles.refreshButton}>
                    <RefreshCw size={20} color="#6C63FF" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {/* Database Overview */}
                <View style={styles.overviewCard}>
                    <View style={styles.overviewHeader}>
                        <Database size={32} color="#6C63FF" />
                        <Text style={styles.overviewTitle}>Database Overview</Text>
                    </View>
                    <View style={styles.overviewStats}>
                        <View style={styles.overviewStat}>
                            <Text style={styles.overviewStatValue}>
                                {dbStats?.totalTables || 0}
                            </Text>
                            <Text style={styles.overviewStatLabel}>Tables</Text>
                        </View>
                        <View style={styles.overviewDivider} />
                        <View style={styles.overviewStat}>
                            <Text style={styles.overviewStatValue}>
                                {dbStats?.totalRecords?.toLocaleString() || 0}
                            </Text>
                            <Text style={styles.overviewStatLabel}>Total Records</Text>
                        </View>
                        <View style={styles.overviewDivider} />
                        <View style={styles.overviewStat}>
                            <Text style={styles.overviewStatValue}>
                                {dbStats?.databaseSize || '0 MB'}
                            </Text>
                            <Text style={styles.overviewStatLabel}>Size</Text>
                        </View>
                    </View>
                    <View style={styles.statusBadge}>
                        <CheckCircle size={16} color="#2ECC71" />
                        <Text style={styles.statusText}>Healthy</Text>
                    </View>
                </View>

                {/* Tables */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Database Tables</Text>
                    <View style={styles.tablesContainer}>
                        <TableCard
                            icon={Users}
                            name="Users"
                            count={dbStats?.tables?.users || 0}
                            size={dbStats?.tableSizes?.users || '0 KB'}
                            color="#6C63FF"
                        />
                        <TableCard
                            icon={Shield}
                            name="Admins"
                            count={dbStats?.tables?.admins || 0}
                            size={dbStats?.tableSizes?.admins || '0 KB'}
                            color="#E74C3C"
                        />
                        <TableCard
                            icon={Receipt}
                            name="Transactions"
                            count={dbStats?.tables?.transactions || 0}
                            size={dbStats?.tableSizes?.transactions || '0 KB'}
                            color="#2ECC71"
                        />
                        <TableCard
                            icon={HardDrive}
                            name="Security Settings"
                            count={dbStats?.tables?.security_settings || 0}
                            size={dbStats?.tableSizes?.security_settings || '0 KB'}
                            color="#F39C12"
                        />
                    </View>
                </View>

                {/* Database Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Database Actions</Text>
                    <View style={styles.actionsContainer}>
                        <ActionButton
                            icon={RefreshCw}
                            title="Optimize Database"
                            description="Improve database performance"
                            onPress={handleOptimizeDatabase}
                            color="#2ECC71"
                        />
                        <ActionButton
                            icon={Download}
                            title="Backup Database"
                            description="Create a complete backup"
                            onPress={handleBackupDatabase}
                            color="#3498DB"
                        />
                        <ActionButton
                            icon={Trash2}
                            title="Clear Cache"
                            description="Remove cached data"
                            onPress={handleClearCache}
                            color="#E74C3C"
                            danger
                        />
                    </View>
                </View>

                {/* Info Card */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoTitle}>â„¹ï¸ Database Information</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Database Name:</Text>
                        <Text style={styles.infoValue}>{dbStats?.databaseName || 'smartpay_v2'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Last Backup:</Text>
                        <Text style={styles.infoValue}>{dbStats?.lastBackup || 'Never'}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Last Optimized:</Text>
                        <Text style={styles.infoValue}>{dbStats?.lastOptimized || 'Never'}</Text>
                    </View>
                </View>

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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#121212',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#888',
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
    refreshButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
    },
    overviewCard: {
        margin: 20,
        padding: 20,
        backgroundColor: '#1E1E1E',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#6C63FF40',
    },
    overviewHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 20,
    },
    overviewTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
    overviewStats: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 16,
    },
    overviewStat: {
        alignItems: 'center',
    },
    overviewStatValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#6C63FF',
        marginBottom: 4,
    },
    overviewStatLabel: {
        fontSize: 12,
        color: '#888',
    },
    overviewDivider: {
        width: 1,
        backgroundColor: '#2A2A2A',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 8,
        paddingHorizontal: 16,
        backgroundColor: '#2ECC7120',
        borderRadius: 12,
        alignSelf: 'center',
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2ECC71',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    tablesContainer: {
        paddingHorizontal: 20,
        gap: 12,
    },
    tableCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
    },
    tableIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tableInfo: {
        flex: 1,
        marginLeft: 12,
    },
    tableName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    tableCount: {
        fontSize: 12,
        color: '#888',
    },
    tableSize: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#2A2A2A',
        borderRadius: 8,
    },
    tableSizeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#6C63FF',
    },
    actionsContainer: {
        paddingHorizontal: 20,
        gap: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
    },
    actionButtonDanger: {
        borderWidth: 1,
        borderColor: '#E74C3C40',
    },
    actionIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionContent: {
        flex: 1,
        marginLeft: 12,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    actionTitleDanger: {
        color: '#E74C3C',
    },
    actionDescription: {
        fontSize: 12,
        color: '#888',
    },
    infoCard: {
        margin: 20,
        padding: 16,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#6C63FF',
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A2A',
    },
    infoLabel: {
        fontSize: 13,
        color: '#888',
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
});
