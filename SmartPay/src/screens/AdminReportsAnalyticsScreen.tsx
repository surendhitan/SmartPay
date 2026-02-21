import React, { useState, useEffect } from 'react';
import { printToFileAsync } from 'expo-print';
import { shareAsync } from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Alert,
    RefreshControl,
    ActivityIndicator,
    Dimensions,
} from 'react-native';
import {
    ArrowLeft,
    TrendingUp,
    Users,
    Receipt,
    DollarSign,
    Calendar,
    Download,
    BarChart3,
    PieChart,
    Activity
} from 'lucide-react-native';
import { API_URL } from '../config';
import { TranslatedText } from '../components/TranslatedText';

const { width } = Dimensions.get('window');

interface AdminReportsAnalyticsScreenProps {
    navigation: any;
    route: any;
}

export default function AdminReportsAnalyticsScreen({ navigation, route }: AdminReportsAnalyticsScreenProps) {
    const admin = route.params?.user || {};

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [analytics, setAnalytics] = useState<any>(null);
    const [selectedPeriod, setSelectedPeriod] = useState('month'); // week, month, year

    useEffect(() => {
        loadAnalytics();
    }, [selectedPeriod]);

    const loadAnalytics = async () => {
        try {
            console.log('ðŸ”— Loading analytics from:', `${API_URL}/admin/analytics?period=${selectedPeriod}`);

            const response = await fetch(`${API_URL}/admin/analytics?period=${selectedPeriod}`);
            const data = await response.json();

            console.log('ðŸ“Š Analytics response:', data);

            if (data.success) {
                setAnalytics(data.analytics);
            } else {
                console.error('Failed to load analytics:', data.message);
            }
        } catch (error) {
            console.error('âŒ Error loading analytics:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadAnalytics();
    };

    const generatePDF = async () => {
        try {
            if (!analytics) return;

            const html = `
                <html>
                    <head>
                        <style>
                            body { font-family: 'Helvetica', sans-serif; padding: 20px; color: #333; }
                            h1 { color: #6C63FF; text-align: center; margin-bottom: 20px; }
                            h2 { color: #444; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 30px; }
                            .period { text-align: center; margin-bottom: 30px; font-size: 14px; color: #666; }
                            .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin-bottom: 20px; }
                            .card { border: 1px solid #eee; padding: 15px; border-radius: 8px; background: #fafafa; }
                            .card-label { font-size: 12px; color: #888; }
                            .card-value { font-size: 24px; font-weight: bold; margin: 5px 0; }
                            .growth { font-size: 12px; }
                            .positive { color: #2ECC71; }
                            .negative { color: #E74C3C; }
                            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                            th { background-color: #f4f4f4; }
                        </style>
                    </head>
                    <body>
                        <h1>SmartPay Analytics Report</h1>
                        <div class="period">
                            Report Period: ${selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}<br>
                            Generated on: ${new Date().toLocaleDateString()}
                        </div>

                        <h2>Key Metrics</h2>
                        <div class="grid">
                            <div class="card">
                                <div class="card-label">Total Revenue</div>
                                <div class="card-value">â‚¹${(analytics.totalRevenue || 0).toLocaleString('en-IN')}</div>
                                <div class="growth ${analytics.revenueGrowth >= 0 ? 'positive' : 'negative'}">
                                    ${analytics.revenueGrowth}% from last period
                                </div>
                            </div>
                            <div class="card">
                                <div class="card-label">Total Transactions</div>
                                <div class="card-value">${(analytics.totalTransactions || 0).toLocaleString('en-IN')}</div>
                                <div class="growth ${analytics.transactionGrowth >= 0 ? 'positive' : 'negative'}">
                                    ${analytics.transactionGrowth}% from last period
                                </div>
                            </div>
                            <div class="card">
                                <div class="card-label">Total Users</div>
                                <div class="card-value">${(analytics.totalUsers || 0).toLocaleString('en-IN')}</div>
                                <div class="growth ${analytics.userGrowth >= 0 ? 'positive' : 'negative'}">
                                    ${analytics.userGrowth}% from last period
                                </div>
                            </div>
                            <div class="card">
                                <div class="card-label">Active Users</div>
                                <div class="card-value">${(analytics.activeUsers || 0).toLocaleString('en-IN')}</div>
                                <div class="growth ${analytics.activeUserGrowth >= 0 ? 'positive' : 'negative'}">
                                    ${analytics.activeUserGrowth}% from last period
                                </div>
                            </div>
                        </div>

                        <h2>Transaction Categories</h2>
                        <table>
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Percentage</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${analytics.categories?.map((cat: any) => `
                                    <tr>
                                        <td>${cat.name}</td>
                                        <td>â‚¹${cat.amount.toLocaleString('en-IN')}</td>
                                        <td>${cat.percentage}%</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>

                        <h2>Top Customers</h2>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Transactions</th>
                                    <th>Total Spent</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${analytics.topCustomers?.map((cus: any) => `
                                    <tr>
                                        <td>${cus.name}</td>
                                        <td>${cus.email}</td>
                                        <td>${cus.transactions}</td>
                                        <td>â‚¹${cus.totalSpent.toLocaleString('en-IN')}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </body>
                </html>
            `;

            const { uri } = await printToFileAsync({ html });
            console.log('PDF generated at:', uri);
            await shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });

        } catch (error) {
            console.error('Error generating PDF:', error);
            Alert.alert('Error', 'Failed to generate PDF report');
        }
    };

    const generateCSV = async () => {
        try {
            if (!analytics) return;

            // Header
            let csv = "Category,Metric,Value\n";

            // Key Metrics
            csv += `Overview,Total Revenue,${analytics.totalRevenue}\n`;
            csv += `Overview,Total Transactions,${analytics.totalTransactions}\n`;
            csv += `Overview,Total Users,${analytics.totalUsers}\n`;
            csv += `Overview,Active Users,${analytics.activeUsers}\n`;

            // Categories
            analytics.categories?.forEach((cat: any) => {
                csv += `Category Breakdown,${cat.name},${cat.amount}\n`;
            });

            // Top Customers Header
            csv += "\nTop Customers,Email,Transactions,Amount\n";
            analytics.topCustomers?.forEach((cus: any) => {
                csv += `${cus.name},${cus.email},${cus.transactions},${cus.totalSpent}\n`;
            });

            const fileName = `smartpay_analytics_${selectedPeriod}_${Date.now()}.csv`;
            const fileUri = ((FileSystem as any).documentDirectory || (FileSystem as any).cacheDirectory) + fileName;

            await FileSystem.writeAsStringAsync(fileUri, csv, { encoding: 'utf8' });
            await shareAsync(fileUri, { UTI: '.csv', mimeType: 'text/csv' });

        } catch (error) {
            console.error('Error generating CSV:', error);
            Alert.alert('Error', 'Failed to generate CSV export');
        }
    };

    const handleExportReport = () => {
        Alert.alert(
            'Export Report',
            'Choose export format:',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'PDF Report',
                    onPress: generatePDF
                },
                {
                    text: 'Excel (CSV)',
                    onPress: generateCSV
                }
            ]
        );
    };

    const StatCard = ({ icon: Icon, title, value, change, color, currency = false }: any) => (
        <View style={[styles.statCard, { borderLeftColor: color }]}>
            <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Icon size={24} color={color} />
            </View>
            <View style={styles.statContent}>
                <TranslatedText text={title} style={styles.statTitle} />
                <Text style={styles.statValue}>
                    {currency && 'â‚¹'}
                    {typeof value === 'number' ? value.toLocaleString('en-IN') : value}
                </Text>
                {change !== undefined && (
                    <View style={styles.statChange}>
                        <TrendingUp size={12} color={change >= 0 ? '#2ECC71' : '#E74C3C'} />
                        <Text style={[styles.statChangeText, { color: change >= 0 ? '#2ECC71' : '#E74C3C' }]}>
                            {change >= 0 ? '+' : ''}{change}% <TranslatedText text="from last period" />
                        </Text>
                    </View>
                )}
            </View>
        </View>
    );

    const CategoryCard = ({ title, amount, percentage, color }: any) => (
        <View style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
                <Text style={styles.categoryTitle}>{title}</Text>
                <Text style={styles.categoryAmount}>â‚¹{amount.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.categoryBar}>
                <View style={[styles.categoryProgress, { width: `${percentage}%`, backgroundColor: color }]} />
            </View>
            <Text style={styles.categoryPercentage}>{percentage}% <TranslatedText text="of total" /></Text>
        </View>
    );

    const PeriodButton = ({ period, label }: any) => (
        <TouchableOpacity
            style={[styles.periodButton, selectedPeriod === period && styles.periodButtonActive]}
            onPress={() => setSelectedPeriod(period)}
        >
            <Text style={[styles.periodButtonText, selectedPeriod === period && styles.periodButtonTextActive]}>
                <TranslatedText text={label} />
            </Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#6C63FF" />
                <TranslatedText text="Loading analytics..." style={styles.loadingText} />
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
                <TranslatedText text="Reports & Analytics" style={styles.headerTitle} />
                <TouchableOpacity onPress={handleExportReport} style={styles.exportButton}>
                    <Download size={20} color="#6C63FF" />
                </TouchableOpacity>
            </View>

            <ScrollView
                style={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6C63FF" />
                }
            >
                {/* Period Selector */}
                <View style={styles.periodSelector}>
                    <PeriodButton period="week" label="Week" />
                    <PeriodButton period="month" label="Month" />
                    <PeriodButton period="year" label="Year" />
                </View>

                {/* Key Metrics */}
                <View style={styles.section}>
                    <TranslatedText text="Key Metrics" style={styles.sectionTitle} />
                    <View style={styles.statsGrid}>
                        <StatCard
                            icon={Users}
                            title="Total Users"
                            value={analytics?.totalUsers || 0}
                            change={analytics?.userGrowth || 0}
                            color="#6C63FF"
                        />
                        <StatCard
                            icon={Receipt}
                            title="Total Transactions"
                            value={analytics?.totalTransactions || 0}
                            change={analytics?.transactionGrowth || 0}
                            color="#2ECC71"
                        />
                        <StatCard
                            icon={DollarSign}
                            title="Total Revenue"
                            value={analytics?.totalRevenue || 0}
                            change={analytics?.revenueGrowth || 0}
                            color="#F39C12"
                            currency
                        />
                        <StatCard
                            icon={Activity}
                            title="Active Users"
                            value={analytics?.activeUsers || 0}
                            change={analytics?.activeUserGrowth || 0}
                            color="#E74C3C"
                        />
                    </View>
                </View>

                {/* Transaction Categories */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <PieChart size={20} color="#888" />
                        <TranslatedText text="Transaction Categories" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.categoriesContainer}>
                        {analytics?.categories?.map((category: any, index: number) => (
                            <CategoryCard
                                key={index}
                                title={category.name}
                                amount={category.amount}
                                percentage={category.percentage}
                                color={category.color}
                            />
                        ))}
                    </View>
                </View>

                {/* Customer Insights */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <BarChart3 size={20} color="#888" />
                        <TranslatedText text="Customer Insights" style={styles.sectionTitle} />
                    </View>
                    <View style={styles.insightsContainer}>
                        <View style={styles.insightCard}>
                            <TranslatedText text="New Customers" style={styles.insightLabel} />
                            <Text style={styles.insightValue}>{analytics?.newCustomers || 0}</Text>
                            <Text style={styles.insightSubtext}><TranslatedText text="This" /> {selectedPeriod}</Text>
                        </View>
                        <View style={styles.insightCard}>
                            <TranslatedText text="Avg. Transaction" style={styles.insightLabel} />
                            <Text style={styles.insightValue}>₹{(analytics?.avgTransaction || 0).toLocaleString('en-IN')}</Text>
                            <TranslatedText text="Per customer" style={styles.insightSubtext} />
                        </View>
                        <View style={styles.insightCard}>
                            <TranslatedText text="Retention Rate" style={styles.insightLabel} />
                            <Text style={styles.insightValue}>{analytics?.retentionRate || 0}%</Text>
                            <TranslatedText text="Customer loyalty" style={styles.insightSubtext} />
                        </View>
                    </View>
                </View>

                {/* Top Customers */}
                <View style={styles.section}>
                    <TranslatedText text="Top Customers" style={styles.sectionTitle} />
                    <View style={styles.topCustomersContainer}>
                        {analytics?.topCustomers?.map((customer: any, index: number) => (
                            <View key={index} style={styles.customerCard}>
                                <View style={styles.customerRank}>
                                    <Text style={styles.customerRankText}>#{index + 1}</Text>
                                </View>
                                <View style={styles.customerInfo}>
                                    <Text style={styles.customerName}>{customer.name}</Text>
                                    <Text style={styles.customerEmail}>{customer.email}</Text>
                                </View>
                                <View style={styles.customerStats}>
                                    <Text style={styles.customerAmount}>₹{customer.totalSpent.toLocaleString('en-IN')}</Text>
                                    <Text style={styles.customerTransactions}>{customer.transactions} txns</Text>
                                </View>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Summary Card */}
                <View style={styles.summaryCard}>
                    <TranslatedText text="Summary" style={styles.summaryTitle} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Period:</Text>
                        <Text style={styles.summaryValue}>{selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <TranslatedText text="Total Volume:" style={styles.summaryLabel} />
                        <Text style={styles.summaryValue}>₹{(analytics?.totalRevenue || 0).toLocaleString('en-IN')}</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <TranslatedText text="Growth Rate:" style={styles.summaryLabel} />
                        <Text style={[styles.summaryValue, { color: (analytics?.revenueGrowth || 0) >= 0 ? '#2ECC71' : '#E74C3C' }]}>
                            {(analytics?.revenueGrowth || 0) >= 0 ? '+' : ''}{analytics?.revenueGrowth || 0}%
                        </Text>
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
    exportButton: {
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
    periodSelector: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
        marginBottom: 20,
    },
    periodButton: {
        flex: 1,
        paddingVertical: 12,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        alignItems: 'center',
    },
    periodButtonActive: {
        backgroundColor: '#6C63FF',
    },
    periodButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#888',
    },
    periodButtonTextActive: {
        color: '#fff',
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#888',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    statsGrid: {
        paddingHorizontal: 20,
        gap: 12,
    },
    statCard: {
        flexDirection: 'row',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
    },
    statIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statContent: {
        flex: 1,
        marginLeft: 12,
    },
    statTitle: {
        fontSize: 12,
        color: '#888',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 4,
    },
    statChange: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statChangeText: {
        fontSize: 11,
        fontWeight: '600',
    },
    categoriesContainer: {
        paddingHorizontal: 20,
        gap: 12,
    },
    categoryCard: {
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
    },
    categoryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    categoryTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
    categoryAmount: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#6C63FF',
    },
    categoryBar: {
        height: 8,
        backgroundColor: '#2A2A2A',
        borderRadius: 4,
        marginBottom: 8,
        overflow: 'hidden',
    },
    categoryProgress: {
        height: '100%',
        borderRadius: 4,
    },
    categoryPercentage: {
        fontSize: 11,
        color: '#888',
    },
    insightsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        gap: 12,
    },
    insightCard: {
        flex: 1,
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    insightLabel: {
        fontSize: 11,
        color: '#888',
        marginBottom: 8,
        textAlign: 'center',
    },
    insightValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#6C63FF',
        marginBottom: 4,
    },
    insightSubtext: {
        fontSize: 10,
        color: '#666',
    },
    topCustomersContainer: {
        paddingHorizontal: 20,
        gap: 12,
    },
    customerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E',
        padding: 16,
        borderRadius: 12,
    },
    customerRank: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#6C63FF20',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    customerRankText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#6C63FF',
    },
    customerInfo: {
        flex: 1,
    },
    customerName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 4,
    },
    customerEmail: {
        fontSize: 12,
        color: '#888',
    },
    customerStats: {
        alignItems: 'flex-end',
    },
    customerAmount: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#2ECC71',
        marginBottom: 4,
    },
    customerTransactions: {
        fontSize: 11,
        color: '#888',
    },
    summaryCard: {
        margin: 20,
        padding: 16,
        backgroundColor: '#1E1E1E',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#6C63FF',
    },
    summaryTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginBottom: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A2A',
    },
    summaryLabel: {
        fontSize: 13,
        color: '#888',
    },
    summaryValue: {
        fontSize: 13,
        fontWeight: '600',
        color: '#fff',
    },
});
