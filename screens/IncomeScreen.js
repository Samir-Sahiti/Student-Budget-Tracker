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
import { getIncome, addIncome, deleteIncome } from "../services/database";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

export default function IncomeScreen({ onUpdateDashboard }) {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);

  const [income, setIncome] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  // Income categories with icons
  const categories = [
    { id: "salary", name: "Salary", icon: "briefcase-outline", color: "#34C759" },
    { id: "freelance", name: "Freelance", icon: "laptop-outline", color: "#007AFF" },
    { id: "business", name: "Business", icon: "business-outline", color: "#AF52DE" },
    { id: "investment", name: "Investment", icon: "trending-up-outline", color: "#FF9500" },
    { id: "gift", name: "Gift", icon: "gift-outline", color: "#FF3B30" },
    { id: "refund", name: "Refund", icon: "refresh-outline", color: "#34C759" },
    { id: "other", name: "Other", icon: "cash-outline", color: "#8E8E93" },
  ];

  // Quick amount presets for income
  const amountPresets = ["100", "500", "1000", "1500", "2000"];

  const fetchIncome = async () => {
    setLoading(true);
    try {
      const data = await getIncome();
      setIncome(data || []);
    } catch (error) {
      Alert.alert("Error fetching income", error.message || "Try again later");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setSource(cat.name);
  };

  const handleAmountPreset = (preset) => {
    setAmount(preset);
  };

  const resetForm = () => {
    setSource("");
    setAmount("");
    setSelectedCategory(null);
  };

  const handleAddIncome = async () => {
    if (!source.trim()) {
      Alert.alert("Missing Information", "Please enter a source for this income");
      return;
    }
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }

    setSaving(true);
    try {
      await addIncome({
        source: source.trim(),
        amount: Number(amount),
        date: new Date().toISOString(),
      });

      resetForm();
      setModalVisible(false);
      fetchIncome();
      onUpdateDashboard?.();
    } catch (error) {
      Alert.alert("Error adding income", error.message || "Try again later");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const proceed = async () => {
      try {
        await deleteIncome(id);
        fetchIncome();
        onUpdateDashboard?.();
      } catch (error) {
        Alert.alert("Error deleting income", error.message || "Try again later");
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Delete this income? This cannot be undone.")) proceed();
    } else {
      Alert.alert("Delete income?", "This action cannot be undone", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: proceed },
      ]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Income</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#34C759" />
      ) : income.length === 0 ? (
        <Text style={styles.emptyText}>No income yet</Text>
      ) : (
        <FlatList
          data={income}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.rowContainer}>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.source}</Text>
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
                <Text style={styles.modalTitle}>Add Income</Text>
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color={theme === "dark" ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Source Input */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Income Source</Text>
                  <TextInput
                    placeholder="e.g. Job, Freelance, Business..."
                    style={styles.titleInput}
                    value={source}
                    onChangeText={setSource}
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
                  <Text style={styles.inputLabel}>Category (Optional)</Text>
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
                    <ActivityIndicator size="small" color="#34C759" />
                    <Text style={styles.savingText}>Saving...</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[
                      styles.saveButton,
                      (!source.trim() || !amount) && styles.saveButtonDisabled,
                      { backgroundColor: '#34C759' }
                    ]}
                    onPress={handleAddIncome}
                    disabled={!source.trim() || !amount}
                  >
                    <Ionicons name="checkmark" size={20} color="white" />
                    <Text style={styles.saveButtonText}>Add Income</Text>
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
