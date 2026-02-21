import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, CreditCard, Clock, Settings } from 'lucide-react-native';

// Import screens
import DashboardScreen from '../screens/DashboardScreen';
import PaymentScreen from '../screens/PaymentScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { TranslatedText } from '../components/TranslatedText';

const Tab = createBottomTabNavigator();

interface MainTabsProps {
    route: any;
}

export default function MainTabs({ route }: MainTabsProps) {
    const userId = route.params?.userId || route.params?.screen?.params?.userId;

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: '#6C63FF',
                tabBarInactiveTintColor: '#999',
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopWidth: 1,
                    borderTopColor: '#E5E5E5',
                    paddingBottom: 8,
                    paddingTop: 8,
                    height: 65,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={DashboardScreen}
                initialParams={{ userId }}
                options={{
                    tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
                    tabBarLabel: ({ color }) => (
                        <TranslatedText
                            text="Home"
                            style={{ fontSize: 12, fontWeight: '600', color }}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="Payment"
                component={PaymentScreen}
                initialParams={{ userId }}
                options={{
                    tabBarIcon: ({ color, size }) => <CreditCard size={size} color={color} />,
                    tabBarLabel: ({ color }) => (
                        <TranslatedText
                            text="Pay"
                            style={{ fontSize: 12, fontWeight: '600', color }}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="Transactions"
                component={TransactionsScreen}
                initialParams={{ userId }}
                options={{
                    tabBarIcon: ({ color, size }) => <Clock size={size} color={color} />,
                    tabBarLabel: ({ color }) => (
                        <TranslatedText
                            text="Activity"
                            style={{ fontSize: 12, fontWeight: '600', color }}
                        />
                    ),
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                initialParams={{ userId }}
                options={{
                    tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
                    tabBarLabel: ({ color }) => (
                        <TranslatedText
                            text="Settings"
                            style={{ fontSize: 12, fontWeight: '600', color }}
                        />
                    ),
                }}
            />
        </Tab.Navigator>
    );
}
