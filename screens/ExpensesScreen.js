import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  Modal,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getExpenses, addExpense, deleteExpense, getBudgets } from "../services/database";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

export default function ExpensesScreen({ onUpdateDashboard }) {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);

  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Predefined categories with icons
  const categories = [
    { id: "food", name: "Food & Dining", icon: "restaurant-outline", color: "#FF9500" },
    { id: "transport", name: "Transportation", icon: "car-outline", color: "#007AFF" },
    { id: "shopping", name: "Shopping", icon: "bag-outline", color: "#AF52DE" },
    { id: "entertainment", name: "Entertainment", icon: "game-controller-outline", color: "#FF3B30" },
    { id: "bills", name: "Bills & Utilities", icon: "receipt-outline", color: "#34C759" },
    { id: "health", name: "Health & Fitness", icon: "fitness-outline", color: "#FFCC00" },
    { id: "education", name: "Education", icon: "school-outline", color: "#5856D6" },
    { id: "other", name: "Other", icon: "ellipsis-horizontal-circle-outline", color: "#8E8E93" },
  ];

  // Quick amount presets
  const amountPresets = ["5", "10", "20", "50", "100"];

  const fetchExpenses = async () => {
    setLoading(true);
    try {
      const data = await getExpenses();
      setExpenses(data || []);
    } catch (error) {
      Alert.alert("Error fetching expenses", error.message || "Try again later");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setCategory(cat.name);
  };

  const handleAmountPreset = (preset) => {
    setAmount(preset);
  };

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setSelectedCategory(null);
  };

  const handleAddExpense = async () => {
    if (!title.trim()) {
      Alert.alert("Missing Information", "Please enter a title for this expense");
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }

    setSaving(true);
    try {
      // Check budget first
      const currentAmount = Number(amount);
      const budgets = await getBudgets();
      const budgetForCategory = budgets.find(b => b.category === (category || "Uncategorized"));

      if (budgetForCategory) {
        // Calculate current monthly total for this category
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

        const monthlyExpenses = expenses
          .filter(e => {
            const expDate = e.date.seconds ? new Date(e.date.seconds * 1000) : new Date(e.date);
            return e.category === (category || "Uncategorized") && expDate >= startOfMonth;
          })
          .reduce((sum, e) => sum + Number(e.amount), 0);

        const newTotal = monthlyExpenses + currentAmount;

        if (newTotal > budgetForCategory.monthly_limit) {
          if (Platform.OS === "web") {
            const confirmed = confirm(`This expense exceeds your monthly budget of €${budgetForCategory.monthly_limit} for ${category}.\n\nCurrent: €${monthlyExpenses}\nNew Total: €${newTotal}\n\nDo you still want to proceed?`);
            if (!confirmed) {
              setSaving(false);
              return;
            }
          } else {
            // Mobile alert logic would go here, but we need to await user input which is tricky in this flow without refactoring to a separate function or using a custom modal.
            // For simplicity in this iteration, we'll assume web-first or standard alert (which is async-ish in RN but doesn't block execution effectively in a linear script without Promise wrapper).
            // Actually, Alert.alert is non-blocking. We need to wrap it.
            return new Promise((resolve) => {
              Alert.alert(
                "Budget Exceeded",
                `This expense exceeds your budget of €${budgetForCategory.monthly_limit}.\nProceed anyway?`,
                [
                  { text: "Cancel", onPress: () => { setSaving(false); resolve(); }, style: "cancel" },
                  { text: "Proceed", onPress: async () => { await proceedToAdd(); resolve(); } }
                ]
              );
            });
          }
        }
      }

      await proceedToAdd();
    } catch (error) {
      Alert.alert("Error adding expense", error.message || "Try again later");
      setSaving(false);
    }
  };

  const proceedToAdd = async () => {
    try {
      await addExpense({
        title: title.trim(),
        amount: Number(amount),
        category: category || "Uncategorized",
        date: new Date().toISOString(),
      });

      resetForm();
      setModalVisible(false);
      fetchExpenses();
      onUpdateDashboard?.();
    } catch (error) {
      Alert.alert("Error adding expense", error.message || "Try again later");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const proceed = async () => {
      try {
        await deleteExpense(id);
        fetchExpenses();
        onUpdateDashboard?.();
      } catch (error) {
        Alert.alert("Error deleting expense", error.message || "Try again later");
      }
    };

    // On mobile, long press; on web, show confirm dialog on normal press
    if (Platform.OS === "web") {
      if (confirm("Delete this expense? This cannot be undone.")) proceed();
    } else {
      Alert.alert("Delete expense?", "This action cannot be undone", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: proceed },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expenses</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : expenses.length === 0 ? (
        <Text style={styles.emptyText}>No expenses yet</Text>
      ) : (
        <FlatList
          data={expenses}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.rowContainer}>
              <View style={styles.card}>
                <View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardSub}>{item.category || "—"}</Text>
                </View>
                <Text style={styles.amount}>€{item.amount.toFixed(2)}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.deleteBtn}
              >
                <Ionicons name="trash-outline" size={24} color="#FF3B30" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Improved Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={styles.modalBackdrop}
              activeOpacity={1}
              onPress={() => setModalVisible(false)}
            />
            <View style={styles.modalContent}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Expense</Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={theme === "dark" ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Title Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>What did you spend on?</Text>
                  <TextInput
                    placeholder="e.g. Coffee, Lunch, Bus ticket..."
                    style={styles.titleInput}
                    value={title}
                    onChangeText={setTitle}
                    maxLength={50}
                    autoFocus={true}
                  />
                </View>

                {/* Amount Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>€</Text>
                    <TextInput
                      placeholder="0.00"
                      style={styles.amountInput}
                      keyboardType="numeric"
                      value={amount}
                      onChangeText={(text) => {
                        // Allow only numbers and decimal point
                        const cleaned = text.replace(/[^0-9.]/g, '');
                        // Ensure only one decimal point
                        const parts = cleaned.split('.');
                        const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                        setAmount(formatted);
                      }}
                      maxLength={10}
                    />
                  </View>

                  {/* Amount Presets */}
                  <View style={styles.presetContainer}>
                    <Text style={styles.presetLabel}>Quick amounts:</Text>
                    <View style={styles.presetButtons}>
                      {amountPresets.map((preset) => (
                        <TouchableOpacity
                          key={preset}
                          style={styles.presetButton}
                          onPress={() => handleAmountPreset(preset)}
                        >
                          <Text style={styles.presetText}>€{preset}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                {/* Category Selection */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Category</Text>
                  <View style={styles.categoryGrid}>
                    {categories.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryButton,
                          selectedCategory?.id === cat.id && styles.categoryButtonSelected
                        ]}
                        onPress={() => handleCategorySelect(cat)}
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
              </ScrollView>

              {/* Save Button */}
              <View style={styles.modalFooter}>
                {saving ? (
                  <View style={styles.savingContainer}>
                    <ActivityIndicator size="small" color="#007AFF" />
                    <Text style={styles.savingText}>Saving...</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.saveButton,
                      (!title.trim() || !amount) && styles.saveButtonDisabled
                    ]}
                    onPress={handleAddExpense}
                    disabled={!title.trim() || !amount}
                  >
                    <Ionicons name="checkmark" size={20} color="white" />
                    <Text style={styles.saveButtonText}>Add Expense</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}
