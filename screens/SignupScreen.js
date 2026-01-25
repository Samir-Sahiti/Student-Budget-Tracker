import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export default function SignupScreen({ navigation }) {
  const { signup, error } = useAuth();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(null);

  const handleSignup = async () => {
    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }
    setLocalError(null);
    setLoading(true);
    try {
      await signup(email, password);
    } catch (err) {
      setLocalError(err.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: isDark ? "#121212" : "#fff" }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Text style={[styles.title, { color: isDark ? "#fff" : "#000" }]}>
        Sign Up
      </Text>

      <TextInput
        style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
        placeholder="Email"
        placeholderTextColor={isDark ? "#888" : "#666"}
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />

      <TextInput
        style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
        placeholder="Password"
        placeholderTextColor={isDark ? "#888" : "#666"}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TextInput
        style={[styles.input, { backgroundColor: isDark ? "#1E1E1E" : "#f2f2f2", color: isDark ? "#fff" : "#000" }]}
        placeholder="Confirm Password"
        placeholderTextColor={isDark ? "#888" : "#666"}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
      />

      {(localError || error) && (
        <Text style={styles.error}>{localError || error}</Text>
      )}

      <TouchableOpacity
        style={[styles.button, { backgroundColor: "#007AFF" }]}
        onPress={handleSignup}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Sign Up</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Login")}>
        <Text style={[styles.link, { color: "#0A84FF" }]}>
          Already have an account? Login
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: { borderRadius: 8, padding: 12, marginBottom: 15 },
  button: { padding: 14, borderRadius: 8, alignItems: "center", marginBottom: 15 },
  buttonText: { color: "white", fontWeight: "bold", fontSize: 16 },
  error: { color: "red", textAlign: "center", marginBottom: 10 },
  link: { textAlign: "center", fontSize: 14 },
});