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
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from "@expo/vector-icons";
import {
  getRecurringTransactions,
  addRecurringTransaction,
  deleteRecurringTransaction,
  updateRecurringTransaction,
} from "../services/database";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

export default function RecurringScreen() {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);
  const isDark = theme === "dark";

  const [recurring, setRecurring] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Form state
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [type, setType] = useState("expense");
  const [frequency, setFrequency] = useState("monthly");
  const [startDate, setStartDate] = useState(new Date());
  const [webStartDate, setWebStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const frequencyOptions = [
    { label: "Daily", value: "daily" },
    { label: "Weekly", value: "weekly" },
    { label: "Monthly", value: "monthly" },
    { label: "Yearly", value: "yearly" },
  ];

  const typeOptions = [
    { label: "Expense", value: "expense", color: "#FF3B30" },
    { label: "Income", value: "income", color: "#34C759" },
  ];

  useEffect(() => {
    loadRecurringTransactions();
  }, []);

  const loadRecurringTransactions = async () => {
    setLoading(true);
    try {
      const data = await getRecurringTransactions();
      setRecurring(data);
    } catch (error) {
      console.log("Error loading recurring transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecurring = async () => {
    if (!title || !amount || !category) {
      Alert.alert("Missing Information", "Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      await addRecurringTransaction({
        title,
        amount: Number(amount),
        category,
        type,
        frequency,
        frequency,
        startDate: startDate.toISOString().split('T')[0],
      });

      setModalVisible(false);
      resetForm();
      loadRecurringTransactions();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add recurring transaction");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRecurring = async (id) => {
    const proceed = async () => {
      setDeletingId(id);
      try {
        await deleteRecurringTransaction(id);
        loadRecurringTransactions();
      } catch (error) {
        Alert.alert("Error", error.message || "Failed to delete");
      } finally {
        setDeletingId(null);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Delete this recurring transaction?")) proceed();
    } else {
      Alert.alert(
        "Delete Recurring Transaction",
        "Are you sure you want to delete this recurring transaction?",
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

  const handleToggleActive = async (item) => {
    try {
      await updateRecurringTransaction(item.id, {
        is_active: !item.is_active,
      });
      loadRecurringTransactions();
    } catch (error) {
      Alert.alert("Error", "Failed to update recurring transaction");
    }
  };

  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setType("expense");
    setFrequency("monthly");
    setStartDate(new Date());
    setWebStartDate(new Date().toISOString().split('T')[0]);
  };

  const getFrequencyIcon = (freq) => {
    switch (freq) {
      case "daily": return "today-outline";
      case "weekly": return "calendar-outline";
      case "monthly": return "calendar-number-outline";
      case "yearly": return "calendar-clear-outline";
      default: return "repeat-outline";
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>Recurring Transactions</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : recurring.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="repeat-outline" size={64} color={isDark ? "#666" : "#ccc"} />
          <Text style={[styles.emptyText, { color: isDark ? "#888" : "#666" }]}>
            No recurring transactions yet
          </Text>
          <Text style={[styles.emptySubtext, { color: isDark ? "#666" : "#999" }]}>
            Set up automatic income or expenses
          </Text>
        </View>
      ) : (
        <FlatList
          data={recurring}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={[styles.recurringCard, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
              <View style={styles.recurringHeader}>
                <View style={styles.recurringInfo}>
                  <Text style={[styles.recurringTitle, { color: isDark ? "#fff" : "#000" }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.recurringCategory, { color: isDark ? "#888" : "#666" }]}>
                    {item.category} • {item.frequency}
                  </Text>
                </View>
                <View style={styles.recurringActions}>
                  <TouchableOpacity
                    onPress={() => handleToggleActive(item)}
                    style={[styles.activeToggle, item.is_active && styles.activeToggleOn]}
                  >
                    <Ionicons
                      name={item.is_active ? "checkmark-circle" : "close-circle"}
                      size={20}
                      color={item.is_active ? "#34C759" : "#FF3B30"}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteRecurring(item.id)}
                    style={styles.deleteBtn}
                    disabled={deletingId === item.id}
                  >
                    {deletingId === item.id ? (
                      <ActivityIndicator size="small" color="#FF3B30" />
                    ) : (
                      <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.recurringFooter}>
                <Text style={[styles.recurringAmount, {
                  color: item.type === 'income' ? "#34C759" : "#FF3B30"
                }]}>
                  {item.type === 'income' ? '+' : '-'}€{item.amount.toFixed(2)}
                </Text>
                <Text style={[styles.recurringDate, { color: isDark ? "#888" : "#666" }]}>
                  Started: {new Date(item.start_date.seconds * 1000).toLocaleDateString()}
                </Text>
              </View>
            </View>
          )}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: "#007AFF" }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <ScrollView style={[styles.modal, { backgroundColor: isDark ? "#000" : "#fff" }]}>
          <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>
            Add Recurring Transaction
          </Text>

          {/* Type Selection */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Type</Text>
            <View style={styles.typeSelector}>
              {typeOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.typeOption,
                    { borderColor: isDark ? "#444" : "#ddd" },
                    type === option.value && { backgroundColor: option.color + "20", borderColor: option.color }
                  ]}
                  onPress={() => setType(option.value)}
                >
                  <Text style={[
                    styles.typeOptionText,
                    { color: type === option.value ? option.color : (isDark ? "#888" : "#666") }
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Title</Text>
            <TextInput
              style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
              placeholder="Transaction title"
              placeholderTextColor={isDark ? "#888" : "#666"}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          {/* Amount */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Amount</Text>
            <View style={[styles.amountContainer, { borderColor: isDark ? "#444" : "#ddd" }]}>
              <Text style={[styles.currencySymbol, { color: isDark ? "#fff" : "#000" }]}>€</Text>
              <TextInput
                style={[styles.amountInput, { color: isDark ? "#fff" : "#000" }]}
                placeholder="0.00"
                placeholderTextColor={isDark ? "#888" : "#666"}
                keyboardType="numeric"
                value={amount}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9.]/g, '');
                  const parts = cleaned.split('.');
                  const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                  setAmount(formatted);
                }}
                maxLength={10}
              />
            </View>
          </View>

          {/* Category */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Category</Text>
            <TextInput
              style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
              placeholder="Category"
              placeholderTextColor={isDark ? "#888" : "#666"}
              value={category}
              onChangeText={setCategory}
            />
          </View>

          {/* Frequency */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Frequency</Text>
            <View style={styles.frequencySelector}>
              {frequencyOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.frequencyOption,
                    { borderColor: isDark ? "#444" : "#ddd" },
                    frequency === option.value && styles.frequencyOptionSelected
                  ]}
                  onPress={() => setFrequency(option.value)}
                >
                  <Ionicons
                    name={getFrequencyIcon(option.value)}
                    size={16}
                    color={frequency === option.value ? "#007AFF" : (isDark ? "#888" : "#666")}
                  />
                  <Text style={[
                    styles.frequencyOptionText,
                    frequency === option.value && styles.frequencyOptionTextSelected
                  ]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Start Date */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Start Date</Text>
            {Platform.OS === 'web' ? (
              <TextInput
                style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
                placeholder="YYYY-MM-DD"
                value={webStartDate}
                onChangeText={(text) => {
                  setWebStartDate(text);
                  // Only update actual date if valid YYYY-MM-DD format
                  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
                    const d = new Date(text);
                    if (!isNaN(d.getTime())) {
                      setStartDate(d);
                    }
                  }
                }}
              />
            ) : (
              <View>
                <TouchableOpacity
                  style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2" }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{ color: isDark ? "#fff" : "#000" }}>
                    {startDate.toLocaleDateString()}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={startDate}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) setStartDate(selectedDate);
                    }}
                  />
                )}
              </View>
            )}
          </View>

          {/* Buttons */}
          <View style={styles.modalFooter}>
            {saving ? (
              <View style={styles.savingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.savingText}>Adding...</Text>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: type === 'income' ? "#34C759" : "#007AFF" }]}
                onPress={handleAddRecurring}
                disabled={!title || !amount || !category}
              >
                <Ionicons name="checkmark" size={20} color="white" />
                <Text style={styles.saveButtonText}>Add Recurring</Text>
              </TouchableOpacity>
            )}
          </View>

          <TouchableOpacity
            onPress={() => {
              setModalVisible(false);
              resetForm();
            }}
            style={styles.cancelBtn}
          >
            <Text style={{ color: isDark ? "#fff" : "#000" }}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },

  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 60 },
  emptyText: { fontSize: 18, fontWeight: "600", marginTop: 16, marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: "center" },

  recurringCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recurringHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  recurringInfo: { flex: 1 },
  recurringTitle: { fontSize: 16, fontWeight: "600", marginBottom: 4 },
  recurringCategory: { fontSize: 14 },
  recurringActions: { flexDirection: "row", alignItems: "center" },
  activeToggle: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 59, 48, 0.1)",
    marginRight: 8,
  },
  activeToggleOn: { backgroundColor: "rgba(52, 199, 89, 0.1)" },
  deleteBtn: { padding: 8 },

  recurringFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  recurringAmount: { fontSize: 18, fontWeight: "bold" },
  recurringDate: { fontSize: 12 },

  fab: {
    position: "absolute",
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  modal: { flex: 1, padding: 20, paddingTop: 60 },
  modalTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },

  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 16, fontWeight: "600", marginBottom: 8 },

  typeSelector: { flexDirection: "row", justifyContent: "space-between" },
  typeOption: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  typeOptionText: { fontSize: 14, fontWeight: "600" },

  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },

  amountContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currencySymbol: { fontSize: 16, marginRight: 8 },
  amountInput: { flex: 1, fontSize: 16, paddingVertical: 12 },

  frequencySelector: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  frequencyOption: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  frequencyOptionSelected: { borderColor: "#007AFF", backgroundColor: "#007AFF10" },
  frequencyOptionText: { fontSize: 14, marginLeft: 8 },
  frequencyOptionTextSelected: { color: "#007AFF", fontWeight: "600" },

  modalFooter: { marginTop: 20 },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    shadowColor: "#007AFF",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  saveButtonText: { color: "white", fontWeight: "600", fontSize: 16, marginLeft: 8 },

  savingContainer: { alignItems: "center", padding: 16 },
  savingText: { color: "#007AFF", fontSize: 16, marginTop: 8 },

  cancelBtn: { alignItems: "center", padding: 16, marginTop: 10 },
});