import React from "react";
import { View, Text, Button, StyleSheet, ScrollView } from "react-native";
import { useAuth } from "../contexts/AuthContext";
import { addAllTestData } from "../services/testData";

export default function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  async function handleAddTestData() {
    try {
      await addAllTestData();
      alert("✅ Test data added!");
    } catch (error) {
      console.error(error);
      alert("❌ Error adding test data");
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Student Budget Tracker</Text>
      <Text style={styles.welcome}>Hello, {user.email}!</Text>

      <View style={styles.buttonContainer}>
        <Button title="Add Test Data" onPress={handleAddTestData} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="View Expenses" onPress={() => navigation.navigate("Expenses")} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="View Subscriptions" onPress={() => navigation.navigate("Subscriptions")} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="View Income" onPress={() => navigation.navigate("Income")} />
      </View>

      <View style={styles.buttonContainer}>
        <Button title="Logout" onPress={logout} color="red" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  welcome: {
    fontSize: 18,
    marginBottom: 30,
    color: "#555",
  },
  buttonContainer: {
    width: "80%",
    marginVertical: 8,
  },
});