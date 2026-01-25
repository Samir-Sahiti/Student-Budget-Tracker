import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useState, useContext } from "react";

import HomeScreen from "../screens/HomeScreen";
import ExpensesScreen from "../screens/ExpensesScreen";
import IncomeScreen from "../screens/IncomeScreen";
import SubscriptionsScreen from "../screens/SubscriptionsScreen";
import RecurringScreen from "../screens/RecurringScreen";
import SavingsScreen from "../screens/SavingsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { ThemeContext } from "../contexts/ThemeContext";

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  const { theme } = useContext(ThemeContext); // 👈 Get current theme
  const isDark = theme === "dark";

  // Shared refresh trigger for dashboard
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerDashboardRefresh = () => setRefreshTrigger(prev => prev + 1);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName;

          switch (route.name) {
            case "Home":
              iconName = "home-outline";
              break;
            case "Expenses":
              iconName = "list-outline";
              break;
            case "Income":
              iconName = "cash-outline";
              break;
            case "Subscriptions":
              iconName = "repeat-outline";
              break;
            case "Recurring":
              iconName = "sync-outline";
              break;
            case "Savings":
              iconName = "wallet-outline";
              break;
            case "Settings":
              iconName = "settings-outline";
              break;
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#2e86de",
        tabBarInactiveTintColor: isDark ? "#aaa" : "gray",
        tabBarStyle: {
          backgroundColor: isDark ? "#121212" : "#fff", // 👈 dark mode bg
          borderTopColor: isDark ? "#333" : "#ddd",
        },
      })}
    >
      <Tab.Screen 
        name="Home"
        children={() => <HomeScreen refreshTrigger={refreshTrigger} />}
      />
      <Tab.Screen 
        name="Expenses"
        children={() => <ExpensesScreen onUpdateDashboard={triggerDashboardRefresh} />}
      />
      <Tab.Screen 
        name="Income"
        children={() => <IncomeScreen onUpdateDashboard={triggerDashboardRefresh} />}
      />
      <Tab.Screen 
        name="Subscriptions"
        children={() => <SubscriptionsScreen onUpdateDashboard={triggerDashboardRefresh} />}
      />
      <Tab.Screen 
        name="Recurring"
        children={() => <RecurringScreen onUpdateDashboard={triggerDashboardRefresh} />}
      />
      <Tab.Screen 
        name="Savings"
        children={() => <SavingsScreen onUpdateDashboard={triggerDashboardRefresh} />}
      />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
