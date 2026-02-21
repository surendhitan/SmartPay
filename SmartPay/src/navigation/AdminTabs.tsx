import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Users, Receipt, Settings } from 'lucide-react-native';

import AdminHomeScreen from '../screens/AdminHomeScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import AdminTransactionsScreen from '../screens/AdminTransactionsScreen';
import AdminSettingsScreen from '../screens/AdminSettingsScreen';

const Tab = createBottomTabNavigator();

interface AdminTabsProps {
    route: any;
}

export default function AdminTabs({ route }: AdminTabsProps) {
    const { user } = route.params || {};

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: '#1E1E1E',
                    borderTopWidth: 0,
                    height: 70,
                    paddingBottom: 10,
                    paddingTop: 10,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                tabBarActiveTintColor: '#E74C3C',
                tabBarInactiveTintColor: '#888',
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                    marginTop: 4,
                },
            }}
        >
            <Tab.Screen
                name="Home"
                component={AdminHomeScreen}
                initialParams={{ user }}
                options={{
                    tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
                }}
            />

            <Tab.Screen
                name="Users"
                component={AdminUsersScreen}
                initialParams={{ user }}
                options={{
                    tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
                }}
            />

            <Tab.Screen
                name="Transactions"
                component={AdminTransactionsScreen}
                initialParams={{ user }}
                options={{
                    tabBarIcon: ({ color, size }) => <Receipt size={size} color={color} />,
                }}
            />

            <Tab.Screen
                name="Settings"
                component={AdminSettingsScreen}
                initialParams={{ user }}
                options={{
                    tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
                }}
            />
        </Tab.Navigator>
    );
}
