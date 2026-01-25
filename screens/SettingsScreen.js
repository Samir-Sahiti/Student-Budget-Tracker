import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
  Button,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigation = useNavigation();
  const isDark = theme === "dark";

  const handleLogout = async () => {
    try {
      await logout();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      Alert.alert("Logout Error", err.message);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? "#121212" : "#fff" },
      ]}
    >
      <Text
        style={[styles.title, { color: isDark ? "#fff" : "#000" }]}
      >
        Settings
      </Text>

      {/* Account Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2" },
        ]}
      >
        <Ionicons
          name="person-circle-outline"
          size={48}
          color={isDark ? "#0A84FF" : "#007AFF"}
        />
        <View style={{ marginLeft: 12 }}>
          <Text style={[styles.label, { color: isDark ? "#aaa" : "#666" }]}>
            Logged in as
          </Text>
          <Text style={[styles.email, { color: isDark ? "#fff" : "#000" }]}>
            {user?.email}
          </Text>
        </View>
      </View>

      {/* Dark Mode Toggle */}
      <View style={styles.toggleRow}>
        <Text style={{ color: isDark ? "#fff" : "#000", fontSize: 16 }}>
          Dark Mode
        </Text>
        <Switch value={isDark} onValueChange={toggleTheme} />
      </View>

      {/* Logout */}
      <Button title="Logout" onPress={handleLogout} color="#ff3b30" />

      <Text style={[styles.footer, { color: isDark ? "#777" : "#999" }]}>
        Student Budget Tracker v1.0
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  label: { fontSize: 12 },
  email: { fontSize: 16, fontWeight: "600" },

  toggleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 30,
    paddingHorizontal: 10,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 14,
    borderRadius: 10,
  },
  logoutText: {
    color: "white",
    fontWeight: "bold",
    marginLeft: 8,
  },

  footer: {
    marginTop: 30,
    textAlign: "center",
    fontSize: 12,
  },
});