import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
  Button,
  ScrollView,
  TextInput,
  Modal,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { getBudgets, setBudget, deleteBudget, getNotificationSettings, updateNotificationSettings } from "../services/database";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigation = useNavigation();
  const isDark = theme === "dark";

  // Budget state
  const [budgets, setBudgets] = React.useState([]);
  const [budgetModalVisible, setBudgetModalVisible] = React.useState(false);
  const [selectedCategory, setSelectedCategory] = React.useState(null);
  const [budgetAmount, setBudgetAmount] = React.useState("");
  const [savingBudget, setSavingBudget] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState(null);

  // Notification state
  const [notifications, setNotifications] = React.useState({
    budgetAlerts: true,
    weeklySummary: true,
    monthlyReport: false,
    spendingReminders: false,
  });
  const [savingNotifications, setSavingNotifications] = React.useState(false);

  // Budget categories
  const budgetCategories = [
    { id: "food", name: "Food & Dining", icon: "restaurant-outline", color: "#FF9500" },
    { id: "transport", name: "Transportation", icon: "car-outline", color: "#007AFF" },
    { id: "entertainment", name: "Entertainment", icon: "game-controller-outline", color: "#AF52DE" },
    { id: "shopping", name: "Shopping", icon: "bag-outline", color: "#FF3B30" },
    { id: "utilities", name: "Utilities", icon: "flash-outline", color: "#34C759" },
    { id: "healthcare", name: "Healthcare", icon: "medical-outline", color: "#FF2D55" },
    { id: "education", name: "Education", icon: "school-outline", color: "#5856D6" },
    { id: "other", name: "Other", icon: "ellipsis-horizontal-outline", color: "#8E8E93" },
  ];

  // Load budgets on component mount
  React.useEffect(() => {
    loadBudgets();
    loadNotificationSettings();
  }, []);

  const loadBudgets = async () => {
    try {
      const budgetData = await getBudgets();
      setBudgets(budgetData);
    } catch (error) {
      console.log("Error loading budgets:", error);
    }
  };

  const handleSaveBudget = async () => {
    if (!selectedCategory || !budgetAmount) {
      Alert.alert("Missing Information", "Please select a category and enter an amount");
      return;
    }

    setSavingBudget(true);
    try {
      await setBudget({
        category: selectedCategory.name,
        monthly_limit: Number(budgetAmount),
      });

      setBudgetModalVisible(false);
      setSelectedCategory(null);
      setBudgetAmount("");
      loadBudgets();
    } catch (error) {
      Alert.alert("Error saving budget", error.message || "Try again later");
    } finally {
      setSavingBudget(false);
    }
  };

  const handleDeleteBudget = async (budgetId) => {
    if (!budgetId) {
      console.error("handleDeleteBudget: No budgetId provided");
      return;
    }

    const proceed = async () => {
      setDeletingId(budgetId);
      try {
        console.log("Attempting to delete budget:", budgetId);
        await deleteBudget(budgetId);
        await loadBudgets();
      } catch (error) {
        console.error("Error in handleDeleteBudget:", error);
        Alert.alert("Error deleting budget", error.message || "Try again later");
      } finally {
        setDeletingId(null);
      }
    };

    if (Platform.OS === "web") {
      if (window.confirm("Delete this budget?")) {
        proceed();
      }
    } else {
      Alert.alert(
        "Delete Budget",
        "Are you sure you want to delete this budget?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: proceed,
          },
        ]
      );
    }
  };

  const loadNotificationSettings = async () => {
    try {
      const settings = await getNotificationSettings();
      if (settings) {
        setNotifications(settings);
      }
    } catch (error) {
      console.log("Error loading notification settings:", error);
    }
  };

  const handleNotificationToggle = async (key, value) => {
    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);

    setSavingNotifications(true);
    try {
      await updateNotificationSettings(updatedNotifications);
    } catch (error) {
      Alert.alert("Error saving notification settings", error.message || "Try again later");
      // Revert on error
      setNotifications(notifications);
    } finally {
      setSavingNotifications(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      Alert.alert("Logout Error", err.message);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? "#121212" : "#fff" }]} showsVerticalScrollIndicator={false}>
      <Text
        style={[styles.title, { color: isDark ? "#fff" : "#000" }]}
      >
        Settings
      </Text>

      {/* Account Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2" },
        ]}
      >
        <Ionicons
          name="person-circle-outline"
          size={48}
          color={isDark ? "#0A84FF" : "#007AFF"}
        />
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.label, { color: isDark ? "#aaa" : "#666" }]}>
            Logged in as
          </Text>
          <Text style={[styles.email, { color: isDark ? "#fff" : "#000" }]}>
            {user?.email}
          </Text>
        </View>
      </View>

      {/* Dark Mode Toggle */}
      <View style={styles.toggleRow}>
        <Text style={{ color: isDark ? "#fff" : "#000", fontSize: 16 }}>
          Dark Mode
        </Text>
        <Switch value={isDark} onValueChange={toggleTheme} />
      </View>

      {/* Budget Limits Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? "#fff" : "#000" }]}>
          Budget Limits
        </Text>
        <Text style={[styles.sectionSubtitle, { color: isDark ? "#888" : "#666" }]}>
          Set monthly spending limits for different categories
        </Text>

        {/* Current Budgets */}
        {budgets.map((budget) => (
          <View key={budget.id} style={[styles.budgetItem, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
            <View style={styles.budgetInfo}>
              <Text style={[styles.budgetCategory, { color: isDark ? "#fff" : "#000" }]}>
                {budget.category}
              </Text>
              <Text style={[styles.budgetAmount, { color: "#007AFF" }]}>
                €{(Number(budget.monthly_limit) || 0).toFixed(2)}/month
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => handleDeleteBudget(budget.id)}
              style={styles.deleteBudgetBtn}
              disabled={deletingId === budget.id}
            >
              {deletingId === budget.id ? (
                <ActivityIndicator size="small" color="#FF3B30" />
              ) : (
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
              )}
            </TouchableOpacity>
          </View>
        ))}

        {/* Add Budget Button */}
        <TouchableOpacity
          style={[styles.addBudgetBtn, { backgroundColor: "#007AFF" }]}
          onPress={() => setBudgetModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.addBudgetText}>Set Budget Limit</Text>
        </TouchableOpacity>
      </View>

      {/* Notification Settings Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: isDark ? "#fff" : "#000" }]}>
          Notifications
        </Text>
        <Text style={[styles.sectionSubtitle, { color: isDark ? "#888" : "#666" }]}>
          Choose what notifications you'd like to receive
        </Text>

        {/* Notification Toggles */}
        <View style={[styles.notificationItem, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
          <View style={styles.notificationInfo}>
            <Ionicons name="alert-circle-outline" size={24} color="#FF9500" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={[styles.notificationTitle, { color: isDark ? "#fff" : "#000" }]}>
                Budget Alerts
              </Text>
              <Text style={[styles.notificationDesc, { color: isDark ? "#888" : "#666" }]}>
                Get notified when you exceed budget limits
              </Text>
            </View>
          </View>
          <Switch
            value={notifications.budgetAlerts}
            onValueChange={(value) => handleNotificationToggle('budgetAlerts', value)}
            disabled={savingNotifications}
          />
        </View>

        <View style={[styles.notificationItem, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
          <View style={styles.notificationInfo}>
            <Ionicons name="calendar-outline" size={24} color="#007AFF" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={[styles.notificationTitle, { color: isDark ? "#fff" : "#000" }]}>
                Weekly Summary
              </Text>
              <Text style={[styles.notificationDesc, { color: isDark ? "#888" : "#666" }]}>
                Receive weekly spending summaries
              </Text>
            </View>
          </View>
          <Switch
            value={notifications.weeklySummary}
            onValueChange={(value) => handleNotificationToggle('weeklySummary', value)}
            disabled={savingNotifications}
          />
        </View>

        <View style={[styles.notificationItem, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
          <View style={styles.notificationInfo}>
            <Ionicons name="bar-chart-outline" size={24} color="#34C759" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={[styles.notificationTitle, { color: isDark ? "#fff" : "#000" }]}>
                Monthly Report
              </Text>
              <Text style={[styles.notificationDesc, { color: isDark ? "#888" : "#666" }]}>
                Get detailed monthly financial reports
              </Text>
            </View>
          </View>
          <Switch
            value={notifications.monthlyReport}
            onValueChange={(value) => handleNotificationToggle('monthlyReport', value)}
            disabled={savingNotifications}
          />
        </View>

        <View style={[styles.notificationItem, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
          <View style={styles.notificationInfo}>
            <Ionicons name="time-outline" size={24} color="#AF52DE" />
            <View style={{ marginLeft: 12, flex: 1 }}>
              <Text style={[styles.notificationTitle, { color: isDark ? "#fff" : "#000" }]}>
                Spending Reminders
              </Text>
              <Text style={[styles.notificationDesc, { color: isDark ? "#888" : "#666" }]}>
                Daily reminders to track your expenses
              </Text>
            </View>
          </View>
          <Switch
            value={notifications.spendingReminders}
            onValueChange={(value) => handleNotificationToggle('spendingReminders', value)}
            disabled={savingNotifications}
          />
        </View>
      </View>

      {/* Budget Modal */}
      <Modal visible={budgetModalVisible} animationType="slide">
        <View style={[styles.modal, { backgroundColor: isDark ? "#000" : "#fff" }]}>
          <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>Set Budget Limit</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Category Selection */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Category</Text>
              <View style={styles.categoryGrid}>
                {budgetCategories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryButton,
                      selectedCategory?.id === cat.id && styles.categoryButtonSelected
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                  >
                    <View style={[styles.categoryIcon, { backgroundColor: cat.color + '20' }]}>
                      <Ionicons name={cat.icon} size={20} color={cat.color} />
                    </View>
                    <Text style={[
                      styles.categoryName,
                      selectedCategory?.id === cat.id && styles.categoryNameSelected
                    ]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Amount Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Monthly Limit</Text>
              <View style={styles.amountContainer}>
                <Text style={[styles.currencySymbol, { color: isDark ? "#fff" : "#000" }]}>€</Text>
                <TextInput
                  placeholder="0.00"
                  style={[styles.amountInput, { color: isDark ? "#fff" : "#000" }]}
                  keyboardType="numeric"
                  value={budgetAmount}
                  onChangeText={(text) => {
                    const cleaned = text.replace(/[^0-9.]/g, '');
                    const parts = cleaned.split('.');
                    const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                    setBudgetAmount(formatted);
                  }}
                  maxLength={10}
                />
              </View>
            </View>
          </ScrollView>

          {/* Save Button */}
          <View style={styles.modalFooter}>
            {savingBudget ? (
              <View style={styles.savingContainer}>
                <Text style={styles.savingText}>Saving...</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  (!selectedCategory || !budgetAmount) && styles.saveButtonDisabled
                ]}
                onPress={handleSaveBudget}
                disabled={!selectedCategory || !budgetAmount}
              >
                <Ionicons name="checkmark" size={20} color="white" />
                <Text style={styles.saveButtonText}>Save Budget</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setBudgetModalVisible(false)}
            style={styles.cancelBtn}
          >
            <Text style={{ color: isDark ? "#fff" : "#000" }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Logout */}
      <Button title="Logout" onPress={handleLogout} color="#ff3b30" />

      <Text style={[styles.footer, { color: isDark ? "#777" : "#999" }]}>
        Student Budget Tracker v1.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  label: { fontSize: 12 },
  email: { fontSize: 16, fontWeight: "600" },

  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },

  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
  },

  budgetItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetCategory: {
    fontSize: 16,
    fontWeight: "600",
  },
  budgetAmount: {
    fontSize: 14,
    marginTop: 2,
  },
  deleteBudgetBtn: {
    padding: 8,
  },

  addBudgetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
  },
  addBudgetText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 8,
  },

  modal: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },

  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  categoryButton: {
    width: "48%",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  categoryButtonSelected: {
    borderColor: "#007AFF",
    backgroundColor: "#007AFF10",
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 12,
    textAlign: "center",
  },
  categoryNameSelected: {
    color: "#007AFF",
    fontWeight: "600",
  },

  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 16,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },

  modalFooter: {
    marginTop: 20,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#007AFF",
    padding: 14,
    borderRadius: 10,
  },
  saveButtonDisabled: {
    backgroundColor: "#ccc",
  },
  saveButtonText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 8,
  },

  savingContainer: {
    alignItems: "center",
    padding: 14,
  },
  savingText: {
    color: "#007AFF",
    fontSize: 16,
  },

  cancelBtn: {
    alignItems: "center",
    padding: 14,
    marginTop: 10,
  },

  notificationItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  notificationInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  notificationDesc: {
    fontSize: 14,
  },

  footer: {
    marginTop: 30,
    textAlign: "center",
    fontSize: 12,
  },
});