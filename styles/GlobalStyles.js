import { StyleSheet } from "react-native";

const GlobalStyles = (theme = "light") => {
  const isDark = theme === "dark";

  return StyleSheet.create({
    container: {
      flex: 1,
      padding: 16,
      backgroundColor: isDark ? "#000" : "#fff",
    },

    title: {
      fontSize: 24,
      fontWeight: "bold",
      marginBottom: 16,
      color: isDark ? "#fff" : "#000",
    },

    card: {
      flex: 1, // full width
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 14,
      borderRadius: 12,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: isDark ? "#444" : "#ddd",
      backgroundColor: isDark ? "#1c1c1e" : "#f5f5f5",
    },

    balanceCard: {
      borderWidth: 2,
    },

    categoryCard: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 12,
      borderRadius: 8,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: isDark ? "#444" : "#ddd",
      backgroundColor: isDark ? "#1c1c1e" : "#f5f5f5",
    },

    cardLabel: {
      fontSize: 16,
      fontWeight: "600",
      color: isDark ? "#fff" : "#000",
    },

    cardValue: {
      fontSize: 16,
      fontWeight: "bold",
      color: isDark ? "#fff" : "#000", // 👈 fixes amounts in dark mode
    },

    cardTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: isDark ? "#fff" : "#000", // 👈 for Income/Expenses/Subscriptions name
    },

    cardSub: {
      fontSize: 14,
      color: isDark ? "#aaa" : "#666", // 👈 for category/subtitle
    },

    amount: {
      fontWeight: "bold",
      fontSize: 16,
      color: isDark ? "#fff" : "#000", // 👈 ensures theme-aware amounts
    },

    emptyText: {
      textAlign: "center",
      marginTop: 40,
      color: "#999",
      fontSize: 16,
    },

    fab: {
      position: "absolute",
      right: 20,
      bottom: 30,
      width: 56,
      height: 56,
      borderRadius: 28,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#007AFF",
      elevation: 5,
    },

    modal: {
      margin: 20,
      padding: 20,
      borderRadius: 12,
      backgroundColor: isDark ? "#111" : "#fff",
      borderWidth: 1,
      borderColor: isDark ? "#444" : "#ddd",
    },

    input: {
      borderWidth: 1,
      borderColor: "#888",
      borderRadius: 8,
      padding: 10,
      marginBottom: 12,
      backgroundColor: isDark ? "#222" : "#f9f9f9",
      color: isDark ? "#fff" : "#000",
    },

    saveBtn: {
      backgroundColor: "#007AFF",
      padding: 14,
      borderRadius: 8,
      alignItems: "center",
      marginTop: 10,
    },

    saveText: {
      color: "#fff",
      fontWeight: "bold",
    },

    rowContainer: {
      flexDirection: "row",
      alignItems: "center",
      width: "100%",
    },

    deleteBtn: {
      marginLeft: 10,
      padding: 6,
    },
  });
};

export default GlobalStyles;