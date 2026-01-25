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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getExpenses, addExpense, deleteExpense } from "../services/database";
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

  const handleAddExpense = async () => {
    console.log("handleAddExpense called", { title, amount, category });
    if (!title || !amount) {
      Alert.alert("Missing fields", "Title and amount are required");
      return;
    }

    setSaving(true);
    try {
      console.log("Calling addExpense...");
      await addExpense({
        title,
        amount: Number(amount),
        category,
        date: new Date().toISOString(),
      });
      console.log("addExpense successful");

      setTitle("");
      setAmount("");
      setCategory("");
      setModalVisible(false);

      fetchExpenses();
      onUpdateDashboard?.();
    } catch (error) {
      console.log("Error adding expense:", error);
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

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Add Expense</Text>

          <TextInput
            placeholder="Title"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            placeholder="Amount"
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
          <TextInput
            placeholder="Category (optional)"
            style={styles.input}
            value={category}
            onChangeText={setCategory}
          />

          {saving && <ActivityIndicator size="large" color="#007AFF" />}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleAddExpense}
            disabled={saving}
          >
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setModalVisible(false)}
            style={styles.cancelBtn}
          >
            <Text>Cancel</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
}
