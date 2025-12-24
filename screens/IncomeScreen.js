import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function IncomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Income</Text>
      <Text>All your income sources will be displayed here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
});