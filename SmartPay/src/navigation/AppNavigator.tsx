import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AdminTabs from './AdminTabs';
import MainTabs from './MainTabs';
import LoadMoneyScreen from '../screens/LoadMoneyScreen';
import BillPaymentScreen from '../screens/BillPaymentScreen';
import MobileRechargeScreen from '../screens/MobileRechargeScreen';
import DTHRechargeScreen from '../screens/DTHRechargeScreen';
import FASTagRechargeScreen from '../screens/FASTagRechargeScreen';
import BroadbandRechargeScreen from '../screens/BroadbandRechargeScreen';
import WaterBillScreen from '../screens/WaterBillScreen';
import GasBillScreen from '../screens/GasBillScreen';
import UpiAppsScreen from '../screens/UpiAppsScreen';
import PaymentGatewayScreen from '../screens/PaymentGatewayScreen';
import BankTransferScreen from '../screens/BankTransferScreen';
import QRCodeScreen from '../screens/QRCodeScreen';
import CardPaymentScreen from '../screens/CardPaymentScreen';
import AdminPersonalInfoScreen from '../screens/AdminPersonalInfoScreen';
import AdminChangePasswordScreen from '../screens/AdminChangePasswordScreen';
import AdminSecuritySettingsScreen from '../screens/AdminSecuritySettingsScreen';
import AdminDatabaseManagementScreen from '../screens/AdminDatabaseManagementScreen';
import AdminReportsAnalyticsScreen from '../screens/AdminReportsAnalyticsScreen';
import AdminSystemConfigurationScreen from '../screens/AdminSystemConfigurationScreen';
import AdminHelpCenterScreen from '../screens/AdminHelpCenterScreen';
import AdminAboutScreen from '../screens/AdminAboutScreen';
import ScanPayScreen from '../screens/ScanPayScreen';
import UserHelpCenterScreen from '../screens/UserHelpCenterScreen';
import UserChangePasswordScreen from '../screens/UserChangePasswordScreen';
import GenerateTPINScreen from '../screens/GenerateTPINScreen';
import NotificationSettingsScreen from '../screens/NotificationSettingsScreen';
import DarkModeSettingsScreen from '../screens/DarkModeSettingsScreen';
import PrivacySecuritySettingsScreen from '../screens/PrivacySecuritySettingsScreen';
import AboutSmartPayScreen from '../screens/AboutSmartPayScreen';
import RewardsScreen from '../screens/RewardsScreen';
import UserNotificationsScreen from '../screens/UserNotificationsScreen';
import TransactionDetailsScreen from '../screens/TransactionDetailsScreen';
import WalletBalanceScreen from '../screens/WalletBalanceScreen';
import LoansScreen from '../screens/LoansScreen';
import RazorpayPaymentScreen from '../screens/RazorpayPaymentScreen';
import OnlinePaymentMethodScreen from '../screens/OnlinePaymentMethodScreen';
import UpiAppSelectionScreen from '../screens/UpiAppSelectionScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName="Onboarding"
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: '#1E1E1E' },
                    animation: 'slide_from_right',
                }}
            >
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />

                <Stack.Screen name="Register" component={RegisterScreen} />

                {/* Admin Tabs */}
                <Stack.Screen name="AdminTabs" component={AdminTabs} />

                {/* User Main Tabs */}
                <Stack.Screen name="MainTabs" component={MainTabs} />

                {/* Individual screens for direct navigation if needed */}
                <Stack.Screen name="Settings" component={SettingsScreen} />
                <Stack.Screen name="Transactions" component={TransactionsScreen} />
                <Stack.Screen name="Payment" component={PaymentScreen} />
                <Stack.Screen name="Rewards" component={RewardsScreen} />


                <Stack.Screen
                    name="LoadMoney"
                    component={LoadMoneyScreen}
                    options={{ animation: 'slide_from_bottom' }}
                />
                <Stack.Screen
                    name="TransactionDetails"
                    component={TransactionDetailsScreen}
                    options={{ animation: 'slide_from_bottom' }}
                />
                <Stack.Screen
                    name="BillPayment"
                    component={BillPaymentScreen}
                />
                <Stack.Screen
                    name="MobileRecharge"
                    component={MobileRechargeScreen}
                />
                <Stack.Screen
                    name="RechargePayment"
                    component={require('../screens/RechargePaymentScreen').default}
                />
                <Stack.Screen
                    name="DTHRecharge"
                    component={DTHRechargeScreen}
                />
                <Stack.Screen
                    name="FASTagRecharge"
                    component={FASTagRechargeScreen}
                />
                <Stack.Screen
                    name="BroadbandRecharge"
                    component={BroadbandRechargeScreen}
                />
                <Stack.Screen
                    name="WaterBill"
                    component={WaterBillScreen}
                />
                <Stack.Screen
                    name="GasBill"
                    component={GasBillScreen}
                />
                <Stack.Screen
                    name="PaymentGateway"
                    component={PaymentGatewayScreen}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="BankTransfer"
                    component={BankTransferScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="QRCode"
                    component={QRCodeScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="ScanPay"
                    component={ScanPayScreen}
                    options={{ animation: 'fade' }}
                />
                <Stack.Screen
                    name="UserHelpCenter"
                    component={UserHelpCenterScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="UserChangePassword"
                    component={UserChangePasswordScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="GenerateTPIN"
                    component={GenerateTPINScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="CardPayment"
                    component={CardPaymentScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminPersonalInfo"
                    component={AdminPersonalInfoScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminChangePassword"
                    component={AdminChangePasswordScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminSecuritySettings"
                    component={AdminSecuritySettingsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminDatabaseManagement"
                    component={AdminDatabaseManagementScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminReportsAnalytics"
                    component={AdminReportsAnalyticsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminSystemConfiguration"
                    component={AdminSystemConfigurationScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminHelpCenter"
                    component={AdminHelpCenterScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AdminAbout"
                    component={AdminAboutScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="NotificationSettings"
                    component={NotificationSettingsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="DarkModeSettings"
                    component={DarkModeSettingsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="PrivacySecuritySettings"
                    component={PrivacySecuritySettingsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="UserNotifications"
                    component={UserNotificationsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="WalletBalance"
                    component={WalletBalanceScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="AboutSmartPay"
                    component={AboutSmartPayScreen}
                    options={{ animation: 'slide_from_right' }}
                />

                <Stack.Screen
                    name="Loans"
                    component={LoansScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="NetBanking"
                    component={require('../screens/NetBankingScreen').default}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="BankLogin"
                    component={require('../screens/BankLoginScreen').default}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="UpiApps"
                    component={UpiAppsScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="LoanDetails"
                    component={require('../screens/LoanDetailsScreen').default}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="RazorpayPayment"
                    component={RazorpayPaymentScreen}
                    options={{ animation: 'slide_from_bottom' }}
                />
                <Stack.Screen
                    name="OnlinePaymentMethod"
                    component={OnlinePaymentMethodScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="UpiAppSelection"
                    component={UpiAppSelectionScreen}
                    options={{ animation: 'slide_from_right' }}
                />
                <Stack.Screen
                    name="LanguageSettings"
                    component={require('../screens/LanguageSettingsScreen').default}
                    options={{ animation: 'slide_from_right' }}
                />

            </Stack.Navigator>
        </NavigationContainer>
    );
}
