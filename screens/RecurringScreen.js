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
  KeyboardAvoidingView,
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

const formatDate = (date) => {
  if (!date) return "—";
  if (date.seconds) return new Date(date.seconds * 1000).toLocaleDateString();
  return new Date(date).toLocaleDateString();
};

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
    <View style={styles.container}>
      {/* Recurring Transactions List */}
      <ScrollView showsVerticalScrollIndicator={false}>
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
              <View style={[styles.card, { padding: 12, alignItems: 'center' }]}>
                <View style={[styles.categoryIconSmall, { backgroundColor: "#007AFF" + "20", marginRight: 0 }]}>
                  <Ionicons name={getFrequencyIcon(item.frequency)} size={24} color="#007AFF" />
                </View>

                <View style={styles.listItemContent}>
                  <Text style={[styles.cardTitle, { marginBottom: 4 }]} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.cardSub} numberOfLines={1}>
                    {item.category} • {item.frequency}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.amount, {
                    color: item.type === 'income' ? "#34C759" : "#FF3B30",
                    marginBottom: 4
                  }]}>
                    {item.type === 'income' ? '+' : '-'}€{item.amount.toFixed(2)}
                  </Text>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      onPress={() => handleToggleActive(item)}
                      style={{ marginRight: 12 }}
                    >
                      <Ionicons
                        name={item.is_active ? "checkmark-circle" : "ellipse-outline"}
                        size={20}
                        color={item.is_active ? "#34C759" : (isDark ? "#555" : "#ccc")}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeleteRecurring(item.id)}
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
              </View>
            )}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        )}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Add Button - Floating at bottom right */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: "#007AFF" }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Modal */}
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
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add Recurring Transaction</Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={isDark ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Type Selection */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Type</Text>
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
                  <Text style={styles.inputLabel}>Title</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                    placeholder="Transaction title"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>

                {/* Amount */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>€</Text>
                    <TextInput
                      style={styles.amountInput}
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
                  <Text style={styles.inputLabel}>Category</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                    placeholder="Category"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    value={category}
                    onChangeText={setCategory}
                  />
                </View>

                {/* Frequency */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Frequency</Text>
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
                  <Text style={styles.inputLabel}>Start Date</Text>
                  {Platform.OS === 'web' ? (
                    <TextInput
                      style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                      placeholder="YYYY-MM-DD"
                      value={webStartDate}
                      onChangeText={(text) => {
                        setWebStartDate(text);
                        if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
                          const d = new Date(text);
                          if (!isNaN(d.getTime())) {
                            setStartDate(d);
                          }
                        }
                      }}
                    />
                  ) : (
                    <TouchableOpacity
                      style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", justifyContent: 'center', borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Text style={{ color: isDark ? "#fff" : "#000" }}>
                        {startDate.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {showDatePicker && Platform.OS !== 'web' && (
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
              </ScrollView>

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
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },

  emptyContainer: { alignItems: "center", justifyContent: "center", paddingVertical: 60 },
  emptyText: { fontSize: 18, fontWeight: "600", marginTop: 16, marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: "center" },

  cancelBtn: { alignItems: "center", padding: 16, marginTop: 10 },
});