import React, { useEffect, useState, useContext } from "react";
import { View, Text, ActivityIndicator, FlatList, Dimensions, ScrollView } from "react-native";
import { useIsFocused } from "@react-navigation/native";
import { ThemeContext } from "../contexts/ThemeContext";
import GlobalStyles from "../styles/GlobalStyles";
import { PieChart } from "react-native-chart-kit";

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
  const [chartData, setChartData] = useState([]);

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

      // Generate chart data
      const colors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF'];
      const chartDataArray = Object.entries(categoryTotals).map(([category, amount], index) => ({
        name: category,
        amount: amount,
        color: colors[index % colors.length],
        legendFontColor: theme === 'dark' ? '#fff' : '#000',
        legendFontSize: 14,
      }));
      setChartData(chartDataArray);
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
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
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
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />

          {/* Expense Categories Chart */}
          {chartData.length > 0 && (
            <View style={styles.chartContainer}>
              <Text style={[styles.title, { marginBottom: 10 }]}>Spending Breakdown</Text>
              <View style={{ alignItems: 'center', width: '100%' }}>
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <PieChart
                    data={chartData.map(d => ({ ...d, name: '' }))} // Hide labels on chart
                    width={Dimensions.get('window').width - 40}
                    height={220}
                    chartConfig={{
                      backgroundColor: theme === 'dark' ? '#121212' : '#fff',
                      backgroundGradientFrom: theme === 'dark' ? '#121212' : '#fff',
                      backgroundGradientTo: theme === 'dark' ? '#121212' : '#fff',
                      color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    }}
                    accessor="amount"
                    backgroundColor="transparent"
                    paddingLeft={(Dimensions.get('window').width - 40) / 4}
                    hasLegend={false}
                    absolute
                  />
                </View>

                {/* Custom Legend */}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 20, gap: 10 }}>
                  {chartData.map((item, index) => (
                    <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10, marginBottom: 5 }}>
                      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: item.color, marginRight: 6 }} />
                      <Text style={{ color: theme === 'dark' ? '#fff' : '#000', fontSize: 12 }}>
                        {item.name.length > 15 ? item.name.substring(0, 15) + '...' : item.name}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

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
              showsVerticalScrollIndicator={false}
              scrollEnabled={false}
            />
          ) : (
            <Text style={styles.emptyText}>No expenses yet</Text>
          )}
        </>
      )}
    </ScrollView>
  );
}