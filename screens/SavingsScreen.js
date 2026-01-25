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
  ProgressBarAndroid,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from "@expo/vector-icons";
import {
  getSavingsGoals,
  addSavingsGoal,
  deleteSavingsGoal,
  addToSavingsGoal,
} from "../services/database";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

export default function SavingsScreen() {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);
  const isDark = theme === "dark";

  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Form state
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState(null);
  const [webDeadline, setWebDeadline] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Add money modal
  const [addMoneyModalVisible, setAddMoneyModalVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [addAmount, setAddAmount] = useState("");

  useEffect(() => {
    loadSavingsGoals();
  }, []);

  const loadSavingsGoals = async () => {
    setLoading(true);
    try {
      const data = await getSavingsGoals();
      setGoals(data);
    } catch (error) {
      console.log("Error loading savings goals:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async () => {
    if (!title || !targetAmount) {
      Alert.alert("Missing Information", "Please fill in title and target amount");
      return;
    }

    setSaving(true);
    try {
      await addSavingsGoal({
        title,
        targetAmount: Number(targetAmount),
        description,
        deadline: deadline ? deadline.toISOString().split('T')[0] : null,
      });

      setModalVisible(false);
      resetForm();
      loadSavingsGoals();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add savings goal");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGoal = async (id) => {
    const proceed = async () => {
      setDeletingId(id);
      try {
        await deleteSavingsGoal(id);
        loadSavingsGoals();
      } catch (error) {
        Alert.alert("Error", error.message || "Failed to delete");
      } finally {
        setDeletingId(null);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Delete this savings goal?")) proceed();
    } else {
      Alert.alert(
        "Delete Savings Goal",
        "Are you sure you want to delete this savings goal?",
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

  const handleAddMoney = async () => {
    if (!addAmount || !selectedGoal) {
      Alert.alert("Missing Information", "Please enter an amount");
      return;
    }

    try {
      await addToSavingsGoal(selectedGoal.id, Number(addAmount));
      setAddMoneyModalVisible(false);
      setAddAmount("");
      setSelectedGoal(null);
      loadSavingsGoals();
      Alert.alert("Success", "Money added to savings goal!");
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add money");
    }
  };

  const resetForm = () => {
    setTitle("");
    setTargetAmount("");
    setDescription("");
    setDeadline(null);
    setWebDeadline("");
  };

  const getProgressPercentage = (current, target) => {
    return Math.min((current / target) * 100, 100);
  };

  const getDaysRemaining = (deadline) => {
    if (!deadline) return null;
    const now = new Date();
    const deadlineDate = deadline.toDate ? deadline.toDate() : new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const formatCurrency = (amount) => {
    return `€${amount.toFixed(2)}`;
  };

  return (
    <View style={styles.container}>
      {/* Savings Goals List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Savings Goals</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : goals.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={64} color={isDark ? "#666" : "#ccc"} />
            <Text style={[styles.emptyText, { color: isDark ? "#888" : "#666" }]}>
              No savings goals yet
            </Text>
            <Text style={[styles.emptySubtext, { color: isDark ? "#666" : "#999" }]}>
              Set targets and start saving for your dreams
            </Text>
          </View>
        ) : (
          <FlatList
            data={goals}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const progress = getProgressPercentage(item.current_amount, item.target_amount);
              const daysRemaining = getDaysRemaining(item.deadline);

              return (
                <View style={[styles.card, { padding: 12, alignItems: 'center' }]}>
                  <View style={[styles.categoryIconSmall, { backgroundColor: "#34C759" + "20", marginRight: 0 }]}>
                    <Ionicons name="wallet-outline" size={24} color="#34C759" />
                  </View>

                  <View style={styles.listItemContent}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}>
                      <Text style={[styles.cardTitle, { flex: 1, marginRight: 4 }]} numberOfLines={1}>{item.title}</Text>
                      {item.is_completed && <Ionicons name="checkmark-circle" size={16} color="#34C759" />}
                    </View>

                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, marginBottom: 6 }}>
                      <Text style={[styles.amount, { fontSize: 14 }]}>{formatCurrency(item.current_amount)}</Text>
                      <Text style={{ color: isDark ? '#666' : '#999', fontSize: 12 }}>of {formatCurrency(item.target_amount)}</Text>
                    </View>

                    {/* Tiny Progress Bar */}
                    <View style={{ height: 4, backgroundColor: isDark ? '#333' : '#eee', borderRadius: 2, width: '100%' }}>
                      <View style={{
                        height: '100%',
                        backgroundColor: item.current_amount >= item.target_amount ? '#34C759' : '#007AFF',
                        width: `${Math.min(progress, 100)}%`,
                        borderRadius: 2
                      }} />
                    </View>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity
                      style={[styles.addMoneyBtn, { backgroundColor: "#34C759", marginRight: 8, padding: 8, borderRadius: 16, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }]}
                      onPress={() => {
                        setSelectedGoal(item);
                        setAddMoneyModalVisible(true);
                      }}
                    >
                      <Ionicons name="add" size={18} color="white" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleDeleteGoal(item.id)}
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
              );
            }}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        )}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* Add Goal Button - Floating at bottom right */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: "#007AFF" }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Goal Modal */}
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
                <Text style={styles.modalTitle}>Create Savings Goal</Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={isDark ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Title */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Goal Title</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                    placeholder="e.g., Vacation Fund, Emergency Savings"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    value={title}
                    onChangeText={setTitle}
                  />
                </View>

                {/* Target Amount */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Target Amount</Text>
                  <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>€</Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      placeholderTextColor={isDark ? "#888" : "#666"}
                      keyboardType="numeric"
                      value={targetAmount}
                      onChangeText={(text) => {
                        const cleaned = text.replace(/[^0-9.]/g, '');
                        const parts = cleaned.split('.');
                        const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                        setTargetAmount(formatted);
                      }}
                      maxLength={10}
                    />
                  </View>
                </View>

                {/* Description */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Description (Optional)</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                    placeholder="What's this savings goal for?"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    multiline
                    numberOfLines={3}
                    value={description}
                    onChangeText={setDescription}
                  />
                </View>

                {/* Deadline */}
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Target Date (Optional)</Text>
                  {Platform.OS === 'web' ? (
                    <TextInput
                      style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", color: isDark ? "#fff" : "#000", borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                      placeholder="YYYY-MM-DD"
                      value={webDeadline}
                      onChangeText={(text) => {
                        setWebDeadline(text);
                        if (text === "") {
                          setDeadline(null);
                        } else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
                          const d = new Date(text);
                          if (!isNaN(d.getTime())) {
                            setDeadline(d);
                          }
                        }
                      }}
                    />
                  ) : (
                    <View>
                      <TouchableOpacity
                        style={[styles.input, { backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8", justifyContent: 'center', borderWidth: 1, borderColor: isDark ? "#444" : "#ddd" }]}
                        onPress={() => setShowDatePicker(true)}
                      >
                        <Text style={{ color: deadline ? (isDark ? "#fff" : "#000") : (isDark ? "#888" : "#666") }}>
                          {deadline ? deadline.toLocaleDateString() : 'Select Date'}
                        </Text>
                      </TouchableOpacity>
                      {showDatePicker && (
                        <DateTimePicker
                          value={deadline || new Date()}
                          mode="date"
                          display="default"
                          onChange={(event, selectedDate) => {
                            setShowDatePicker(false);
                            if (selectedDate) setDeadline(selectedDate);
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
                      <Text style={styles.savingText}>Creating goal...</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.saveButton, { backgroundColor: "#007AFF" }]}
                      onPress={handleAddGoal}
                      disabled={!title || !targetAmount}
                    >
                      <Ionicons name="checkmark" size={20} color="white" />
                      <Text style={styles.saveButtonText}>Create Goal</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Money Modal - Keeping minimal but can upgrade if needed */}
      <Modal visible={addMoneyModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={[styles.addMoneyCard, { backgroundColor: isDark ? "#1E1E1E" : "#fff", width: '90%', top: '30%', position: 'absolute', alignSelf: 'center' }]}>
            <Text style={[styles.addMoneyTitle, { color: isDark ? "#fff" : "#000" }]}>
              Add Money to Goal
            </Text>
            <Text style={[styles.addMoneySubtitle, { color: isDark ? "#888" : "#666" }]}>
              {selectedGoal?.title}
            </Text>

            <View style={styles.amountContainer}>
              <Text style={[styles.currencySymbol, { color: isDark ? "#fff" : "#000" }]}>€</Text>
              <TextInput
                style={[styles.amountInput, { color: isDark ? "#fff" : "#000" }]}
                placeholder="0.00"
                placeholderTextColor={isDark ? "#888" : "#666"}
                keyboardType="numeric"
                value={addAmount}
                onChangeText={(text) => {
                  const cleaned = text.replace(/[^0-9.]/g, '');
                  const parts = cleaned.split('.');
                  const formatted = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
                  setAddAmount(formatted);
                }}
                autoFocus
              />
            </View>

            <View style={styles.addMoneyButtons}>
              <TouchableOpacity
                style={[styles.addMoneyBtnSecondary, { borderColor: isDark ? "#444" : "#ddd" }]}
                onPress={() => {
                  setAddMoneyModalVisible(false);
                  setAddAmount("");
                  setSelectedGoal(null);
                }}
              >
                <Text style={[styles.addMoneyBtnTextSecondary, { color: isDark ? "#fff" : "#000" }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addMoneyBtnPrimary, { backgroundColor: "#34C759" }]}
                onPress={handleAddMoney}
                disabled={!addAmount}
              >
                <Text style={styles.addMoneyBtnTextPrimary}>Add Money</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}