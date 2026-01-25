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
import DateTimePicker from "@react-native-community/datetimepicker";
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
  if (date.seconds) return new Date(date.seconds * 1000).toLocaleDateString();
  return new Date(date).toLocaleDateString();
};

export default function SubscriptionsScreen({ onUpdateDashboard }) {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);
  const isDark = theme === "dark";

  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [serviceName, setServiceName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [nextBillingDate, setNextBillingDate] = useState(new Date());
  const [webNextBillingDate, setWebNextBillingDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const categories = [
    { id: "music", name: "Music", icon: "musical-notes-outline", color: "#FF2D55" },
    { id: "video", name: "Streaming", icon: "tv-outline", color: "#5856D6" },
    { id: "gaming", name: "Gaming", icon: "game-controller-outline", color: "#FF9500" },
    { id: "social", name: "Social", icon: "people-outline", color: "#007AFF" },
    { id: "software", name: "Software", icon: "desktop-outline", color: "#34C759" },
    { id: "news", name: "News", icon: "newspaper-outline", color: "#AF52DE" },
    { id: "fitness", name: "Fitness", icon: "fitness-outline", color: "#FF3B30" },
    { id: "other", name: "Other", icon: "ellipsis-horizontal-circle-outline", color: "#8E8E93" },
  ];

  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const data = await getSubscriptions();
      setSubscriptions(data || []);
    } catch (error) {
      Alert.alert("Error fetching subscriptions", error.message || "Try again later");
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
        next_billing_date: nextBillingDate.toISOString().split("T")[0],
        category: selectedCategory?.name || "Other",
      });
      resetForm();
      setModalVisible(false);
      fetchSubscriptions();
      onUpdateDashboard?.();
    } catch (error) {
      Alert.alert("Error adding subscription", error.message || "Try again later");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setServiceName("");
    setAmount("");
    setBillingCycle("monthly");
    setNextBillingDate(new Date());
    setWebNextBillingDate(new Date().toISOString().split("T")[0]);
    setSelectedCategory(null);
  };

  const handleDelete = async (id) => {
    const proceed = async () => {
      setDeletingId(id);
      try {
        await deleteSubscription(id);
        fetchSubscriptions();
        onUpdateDashboard?.();
      } catch (error) {
        Alert.alert("Error deleting subscription", error.message || "Try again later");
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

  const getCategoryIcon = (catName) => {
    const cat = categories.find((c) => c.name === catName);
    return cat ? { icon: cat.icon, color: cat.color } : { icon: "card-outline", color: "#8E8E93" };
  };

  return (
    <View style={styles.container}>
      {/* Subscriptions List */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Subscriptions</Text>
        {loading ? (
          <ActivityIndicator size="large" color="#FF9500" />
        ) : subscriptions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="card-outline" size={64} color={isDark ? "#666" : "#ccc"} />
            <Text style={[styles.emptyText, { color: isDark ? "#888" : "#666" }]}>
              No subscriptions yet
            </Text>
            <Text style={[styles.emptySubtext, { color: isDark ? "#666" : "#999" }]}>
              Track your recurring payments
            </Text>
          </View>
        ) : (
          <FlatList
            data={subscriptions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const { icon, color } = getCategoryIcon(item.category);
              return (
                <View style={[styles.card, { padding: 12, alignItems: 'center' }]}>
                  <View style={[styles.categoryIconSmall, { backgroundColor: color + "20", marginRight: 0 }]}>
                    <Ionicons name={icon} size={24} color={color} />
                  </View>

                  <View style={styles.listItemContent}>
                    <Text style={[styles.cardTitle, { marginBottom: 4 }]} numberOfLines={1}>{item.service_name}</Text>
                    <Text style={styles.cardSub} numberOfLines={1}>
                      {item.billing_cycle} • {formatDate(item.next_billing_date)}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.amount, { marginBottom: 4 }]}>€{item.amount.toFixed(2)}</Text>
                    <TouchableOpacity
                      onPress={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      style={{ padding: 4 }}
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

      {/* Floating Add Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="white" />
      </TouchableOpacity>

      {/* Modal */}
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
                <Text style={styles.modalTitle}>Add Subscription</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={isDark ? "#fff" : "#000"} />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Service Name */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Service Name</Text>
                  <TextInput
                    placeholder="e.g. Spotify, Netflix"
                    placeholderTextColor={isDark ? "#888" : "#666"}
                    style={[
                      styles.input,
                      {
                        backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8",
                        color: isDark ? "#fff" : "#000",
                        borderWidth: 1,
                        borderColor: isDark ? "#444" : "#ddd",
                      },
                    ]}
                    value={serviceName}
                    onChangeText={setServiceName}
                  />
                </View>

                {/* Amount */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Amount</Text>
                  <View style={styles.amountContainer}>
                    <Text style={styles.currencySymbol}>€</Text>
                    <TextInput
                      placeholder="0.00"
                      placeholderTextColor={isDark ? "#888" : "#666"}
                      style={styles.amountInput}
                      keyboardType="numeric"
                      value={amount}
                      onChangeText={setAmount}
                    />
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
                          selectedCategory?.id === cat.id && styles.categoryButtonSelected,
                        ]}
                        onPress={() => setSelectedCategory(cat)}
                      >
                        <View style={[styles.categoryIcon, { backgroundColor: cat.color + "20" }]}>
                          <Ionicons name={cat.icon} size={20} color={cat.color} />
                        </View>
                        <Text
                          style={[
                            styles.categoryName,
                            selectedCategory?.id === cat.id && styles.categoryNameSelected,
                          ]}
                        >
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Billing Cycle */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Billing Cycle</Text>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    {["monthly", "yearly"].map((cycle) => (
                      <TouchableOpacity
                        key={cycle}
                        style={[
                          styles.categoryButton,
                          { minWidth: "auto", flex: 1 },
                          billingCycle === cycle && styles.categoryButtonSelected,
                        ]}
                        onPress={() => setBillingCycle(cycle)}
                      >
                        <Text
                          style={[
                            styles.categoryName,
                            { fontSize: 14 },
                            billingCycle === cycle && styles.categoryNameSelected,
                          ]}
                        >
                          {cycle.charAt(0).toUpperCase() + cycle.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Next Billing Date */}
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Next Billing Date</Text>
                  {Platform.OS === "web" ? (
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8",
                          color: isDark ? "#fff" : "#000",
                          borderWidth: 1,
                          borderColor: isDark ? "#444" : "#ddd",
                        },
                      ]}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={isDark ? "#888" : "#666"}
                      value={webNextBillingDate}
                      onChangeText={(text) => {
                        setWebNextBillingDate(text);
                        if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
                          const d = new Date(text);
                          if (!isNaN(d.getTime())) setNextBillingDate(d);
                        }
                      }}
                    />
                  ) : (
                    <TouchableOpacity
                      style={[
                        styles.input,
                        {
                          backgroundColor: isDark ? "#2c2c2e" : "#f8f8f8",
                          justifyContent: "center",
                          borderWidth: 1,
                          borderColor: isDark ? "#444" : "#ddd",
                        },
                      ]}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Text style={{ color: isDark ? "#fff" : "#000" }}>
                        {nextBillingDate.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  )}
                  {showDatePicker && Platform.OS !== "web" && (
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
              </ScrollView>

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
                      (!serviceName || !amount) && styles.saveButtonDisabled,
                    ]}
                    onPress={handleAddSubscription}
                    disabled={saving || !serviceName || !amount}
                  >
                    <Ionicons name="checkmark" size={20} color="white" />
                    <Text style={styles.saveButtonText}>Save Subscription</Text>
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
