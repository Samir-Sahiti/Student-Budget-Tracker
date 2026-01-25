import React, { useEffect, useState, useContext } from "react";
import { View, Text, ActivityIndicator, FlatList } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";

import {
  getExpenses,
  getIncome,
  getSubscriptions,
} from "../services/database";

export default function HomeScreen({ refreshTrigger }) {
  const { theme } = useContext(ThemeContext);
  const styles = GlobalStyles(theme);

  const [loading, setLoading] = useState(true);
  const [totalExpenses, setTotalExpenses] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalSubscriptions, setTotalSubscriptions] = useState(0);
  const [expensesByCategory, setExpensesByCategory] = useState({});

  const isFocused = useIsFocused();

  const fetchTotals = async () => {
    setLoading(true);
    try {
      const expenses = await getExpenses();
      const income = await getIncome();
      const subscriptions = await getSubscriptions();

      setTotalExpenses(
        expenses?.reduce((sum, e) => sum + Number(e.amount), 0) || 0
      );

      // Calculate expenses by category
      const categoryTotals = {};
      expenses?.forEach(e => {
        const cat = e.category || "Uncategorized";
        categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(e.amount);
      });
      setExpensesByCategory(categoryTotals);
      setTotalIncome(
        income?.reduce((sum, i) => sum + Number(i.amount), 0) || 0
      );
      setTotalSubscriptions(
        subscriptions?.reduce((sum, s) => sum + Number(s.amount), 0) || 0
      );
    } catch (err) {
      console.log("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused || refreshTrigger) fetchTotals();
  }, [isFocused, refreshTrigger]);

  const remainingBalance =
    totalIncome - totalExpenses - totalSubscriptions;

  const cards = [
    { label: "Total Income", value: totalIncome, color: "#34C759" },
    { label: "Total Expenses", value: totalExpenses, color: "#FF3B30" },
    { label: "Subscriptions", value: totalSubscriptions, color: "#FF9500" },
    {
      label: "Remaining Balance",
      value: remainingBalance,
      color: remainingBalance >= 0 ? "#007AFF" : "#FF3B30",
      isBalance: true,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" />
      ) : (
        <>
          <FlatList
            data={cards}
            keyExtractor={(item) => item.label}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.card,
                  item.isBalance && styles.balanceCard,
                ]}
              >
                <Text style={styles.cardLabel}>{item.label}</Text>
                <Text style={[styles.cardValue, { color: item.color }]}>
                  €{item.value.toFixed(2)}
                </Text>
              </View>
            )}
          />

          {/* Expenses by Category */}
          <Text style={[styles.title, { marginTop: 20 }]}>Expenses by Category</Text>
          {Object.keys(expensesByCategory).length > 0 ? (
            <FlatList
              data={Object.entries(expensesByCategory)}
              keyExtractor={(item) => item[0]}
              renderItem={({ item }) => (
                <View style={styles.categoryCard}>
                  <Text style={styles.cardLabel}>{item[0]}</Text>
                  <Text style={[styles.cardValue, { color: "#FF3B30" }]}>
                    €{item[1].toFixed(2)}
                  </Text>
                </View>
              )}
            />
          ) : (
            <Text style={styles.emptyText}>No expenses yet</Text>
          )}
        </>
      )}
    </View>
  );
}