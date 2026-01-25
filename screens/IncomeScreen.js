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

  const handleAddIncome = async () => {
    console.log("handleAddIncome called", { source, amount });
    if (!source || !amount) {
      Alert.alert("Missing fields", "Source and amount are required");
      return;
    }

    setSaving(true);
    try {
      console.log("Calling addIncome...");
      await addIncome({
        source,
        amount: Number(amount),
        date: new Date().toISOString(),
      });
      console.log("addIncome successful");

      setSource("");
      setAmount("");
      setModalVisible(false);

      fetchIncome();
      onUpdateDashboard?.();
    } catch (error) {
      console.log("Error adding income:", error);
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

      {/* Modal */}
      <Modal visible={modalVisible} animationType="slide">
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Add Income</Text>

          <TextInput
            placeholder="Source"
            style={styles.input}
            value={source}
            onChangeText={setSource}
          />
          <TextInput
            placeholder="Amount"
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />

          {saving && <ActivityIndicator size="large" color="#34C759" />}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleAddIncome}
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
