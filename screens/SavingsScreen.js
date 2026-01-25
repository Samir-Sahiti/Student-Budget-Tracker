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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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
              <View style={[styles.goalCard, { backgroundColor: isDark ? "#1E1E1E" : "#f9f9f9" }]}>
                <View style={styles.goalHeader}>
                  <View style={styles.goalInfo}>
                    <Text style={[styles.goalTitle, { color: isDark ? "#fff" : "#000" }]}>
                      {item.title}
                    </Text>
                    {item.description ? (
                      <Text style={[styles.goalDescription, { color: isDark ? "#888" : "#666" }]}>
                        {item.description}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.goalActions}>
                    {item.is_completed && (
                      <View style={styles.completedBadge}>
                        <Ionicons name="checkmark-circle" size={16} color="#34C759" />
                      </View>
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeleteGoal(item.id)}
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

                <View style={styles.progressSection}>
                  <View style={styles.amountsRow}>
                    <Text style={[styles.currentAmount, { color: isDark ? "#fff" : "#000" }]}>
                      {formatCurrency(item.current_amount)}
                    </Text>
                    <Text style={[styles.targetAmount, { color: isDark ? "#888" : "#666" }]}>
                      of {formatCurrency(item.target_amount)}
                    </Text>
                  </View>

                  <View style={styles.progressBarContainer}>
                    {Platform.OS === 'android' ? (
                      <ProgressBarAndroid
                        styleAttr="Horizontal"
                        indeterminate={false}
                        progress={progress / 100}
                        color="#007AFF"
                        style={styles.progressBar}
                      />
                    ) : (
                      <View style={styles.progressBar}>
                        <View
                          style={[
                            styles.progressFill,
                            { width: `${progress}%` }
                          ]}
                        />
                      </View>
                    )}
                    <Text style={[styles.progressText, { color: isDark ? "#888" : "#666" }]}>
                      {progress.toFixed(1)}%
                    </Text>
                  </View>
                </View>

                <View style={styles.goalFooter}>
                  {daysRemaining !== null && (
                    <Text style={[styles.daysRemaining, {
                      color: daysRemaining > 0 ? (isDark ? "#888" : "#666") : "#FF3B30"
                    }]}>
                      {daysRemaining > 0 ? `${daysRemaining} days left` : "Deadline passed"}
                    </Text>
                  )}
                  <TouchableOpacity
                    style={[styles.addMoneyBtn, { backgroundColor: "#34C759" }]}
                    onPress={() => {
                      setSelectedGoal(item);
                      setAddMoneyModalVisible(true);
                    }}
                  >
                    <Ionicons name="add" size={16} color="white" />
                    <Text style={styles.addMoneyText}>Add Money</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      )}

      {/* Add Goal Button */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: "#007AFF" }]}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Add Goal Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <ScrollView style={[styles.modal, { backgroundColor: isDark ? "#000" : "#fff" }]}>
          <Text style={[styles.modalTitle, { color: isDark ? "#fff" : "#000" }]}>
            Create Savings Goal
          </Text>

          {/* Title */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: isDark ? "#fff" : "#000" }]}>Goal Title</Text>
            <TextInput
              style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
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
              <Text style={[styles.currencySymbol, { color: isDark ? "#fff" : "#000" }]}>€</Text>
              <TextInput
                style={[styles.amountInput, { color: isDark ? "#fff" : "#000" }]}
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
              style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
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
                style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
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
                  style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2" }]}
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

      {/* Add Money Modal */}
      <Modal visible={addMoneyModalVisible} animationType="fade">
        <View style={[styles.addMoneyModal, { backgroundColor: isDark ? "#000" : "#fff" }]}>
          <View style={[styles.addMoneyCard, { backgroundColor: isDark ? "#1E1E1E" : "#fff" }]}>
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
    </ScrollView>
  );
}