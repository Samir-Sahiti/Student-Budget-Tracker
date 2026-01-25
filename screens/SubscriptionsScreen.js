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
} from "react-native";
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from "@expo/vector-icons";
import {
  getSubscriptions,
  addSubscription,
  deleteSubscription,
} from "../services/database";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

const formatDate = (date) => {
  if (!date) return "—";

  // Firestore Timestamp
  if (date.seconds) {
    return new Date(date.seconds * 1000).toLocaleDateString();
  }

  // Already a string or JS Date
  return new Date(date).toLocaleDateString();
};

export default function SubscriptionsScreen({ onUpdateDashboard }) {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [serviceName, setServiceName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] = useState("");
  const [nextBillingDate, setNextBillingDate] = useState(new Date());
  const [webNextBillingDate, setWebNextBillingDate] = useState(new Date().toISOString().split('T')[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const data = await getSubscriptions();
      setSubscriptions(data || []);
    } catch (error) {
      Alert.alert(
        "Error fetching subscriptions",
        error.message || "Try again later"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleAddSubscription = async () => {
    if (!serviceName || !amount) {
      Alert.alert("Missing fields", "Service name and amount are required");
      return;
    }

    setSaving(true);
    try {
      await addSubscription({
        service_name: serviceName,
        amount: Number(amount),
        billing_cycle: billingCycle,
        next_billing_date: nextBillingDate.toISOString().split('T')[0],
      });

      setServiceName("");
      setAmount("");
      setBillingCycle("");
      setNextBillingDate(new Date());
      setWebNextBillingDate(new Date().toISOString().split('T')[0]);
      setModalVisible(false);

      fetchSubscriptions();
      onUpdateDashboard?.();
    } catch (error) {
      Alert.alert(
        "Error adding subscription",
        error.message || "Try again later"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const proceed = async () => {
      setDeletingId(id);
      try {
        await deleteSubscription(id);
        fetchSubscriptions();
        onUpdateDashboard?.();
      } catch (error) {
        Alert.alert(
          "Error deleting subscription",
          error.message || "Try again later"
        );
      } finally {
        setDeletingId(null);
      }
    };

    if (Platform.OS === "web") {
      if (confirm("Delete this subscription? This cannot be undone.")) proceed();
    } else {
      Alert.alert("Delete subscription?", "This action cannot be undone", [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: proceed },
      ]);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>Subscriptions</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#FF9500" />
      ) : subscriptions.length === 0 ? (
        <Text style={styles.emptyText}>No subscriptions yet</Text>
      ) : (
        <FlatList
          data={subscriptions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.rowContainer}>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.service_name}</Text>
                <Text style={styles.cardSub}>
                  {item.billing_cycle || "—"} • Next: {formatDate(item.next_billing_date)}
                </Text>
                <Text style={styles.amount}>€{item.amount.toFixed(2)}</Text>
              </View>
              <TouchableOpacity
                onPress={() => handleDelete(item.id)}
                style={styles.deleteBtn}
                disabled={deletingId === item.id}
              >
                {deletingId === item.id ? (
                  <ActivityIndicator size="small" color="#FF3B30" />
                ) : (
                  <Ionicons name="trash-outline" size={24} color="#FF3B30" />
                )}
              </TouchableOpacity>
            </View>
          )}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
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
          <Text style={styles.modalTitle}>Add Subscription</Text>

          <TextInput
            placeholder="Service name"
            style={styles.input}
            value={serviceName}
            onChangeText={setServiceName}
          />
          <TextInput
            placeholder="Amount"
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
          />
          <TextInput
            placeholder="Billing cycle (monthly, yearly)"
            style={styles.input}
            value={billingCycle}
            onChangeText={setBillingCycle}
          />
          {Platform.OS === 'web' ? (
            <TextInput
              style={styles.input}
              placeholder="Next billing date (YYYY-MM-DD)"
              value={webNextBillingDate}
              onChangeText={(text) => {
                setWebNextBillingDate(text);
                if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
                  const d = new Date(text);
                  if (!isNaN(d.getTime())) {
                    setNextBillingDate(d);
                  }
                }
              }}
            />
          ) : (
            <View>
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={{ color: "#000", paddingVertical: 4 }}>
                  {nextBillingDate.toLocaleDateString()}
                </Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={nextBillingDate}
                  mode="date"
                  display="default"
                  onChange={(event, selectedDate) => {
                    setShowDatePicker(false);
                    if (selectedDate) setNextBillingDate(selectedDate);
                  }}
                />
              )}
            </View>
          )}

          {saving && <ActivityIndicator size="large" color="#FF9500" />}

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.6 }]}
            onPress={handleAddSubscription}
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
    </ScrollView>
  );
}
