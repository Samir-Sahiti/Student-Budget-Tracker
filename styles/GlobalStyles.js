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

    chartContainer: {
      alignItems: "center",
      marginVertical: 20,
      padding: 10,
      borderRadius: 12,
      backgroundColor: isDark ? "#1c1c1e" : "#f9f9f9",
      borderWidth: 1,
      borderColor: isDark ? "#333" : "#e0e0e0",
    },

    cardLabel: {
      fontSize: 16,
      fontWeight: "600",
      color: isDark ? "#fff" : "#000",
    },

    cardValue: {
      fontSize: 16,
      fontWeight: "bold",
      color: isDark ? "#fff" : "#000",
    },

    listItemContent: {
      flex: 1,
      flexDirection: "column",
      justifyContent: "center",
      paddingHorizontal: 12,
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

    // New Modal Styles
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },

    modalBackdrop: {
      flex: 1,
    },

    modalContent: {
      backgroundColor: isDark ? '#1c1c1e' : '#fff',
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '80%',
      minHeight: '60%',
    },

    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#333' : '#e0e0e0',
    },

    modalTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
    },

    closeButton: {
      padding: 4,
    },

    inputGroup: {
      padding: 20,
      paddingBottom: 0,
    },

    inputLabel: {
      fontSize: 16,
      fontWeight: '600',
      color: isDark ? '#fff' : '#000',
      marginBottom: 8,
    },

    titleInput: {
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      backgroundColor: isDark ? '#2c2c2e' : '#f8f8f8',
      color: isDark ? '#fff' : '#000',
    },

    amountContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
      borderRadius: 12,
      backgroundColor: isDark ? '#2c2c2e' : '#f8f8f8',
      marginBottom: 12,
    },

    currencySymbol: {
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
      paddingLeft: 16,
      paddingRight: 8,
    },

    amountInput: {
      flex: 1,
      padding: 16,
      fontSize: 18,
      fontWeight: 'bold',
      color: isDark ? '#fff' : '#000',
    },

    presetContainer: {
      marginTop: 8,
    },

    presetLabel: {
      fontSize: 14,
      color: isDark ? '#aaa' : '#666',
      marginBottom: 8,
    },

    presetButtons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },

    presetButton: {
      backgroundColor: isDark ? '#3a3a3c' : '#f0f0f0',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
    },

    presetText: {
      fontSize: 14,
      fontWeight: '500',
      color: isDark ? '#fff' : '#000',
    },

    categoryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },

    categoryButton: {
      flex: 1,
      minWidth: '45%',
      alignItems: 'center',
      padding: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: isDark ? '#444' : '#ddd',
      backgroundColor: isDark ? '#2c2c2e' : '#f8f8f8',
    },

    categoryButtonSelected: {
      borderColor: '#007AFF',
      backgroundColor: '#007AFF10',
    },

    categoryIcon: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },

    categoryIconSmall: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    categoryName: {
      fontSize: 12,
      fontWeight: '500',
      color: isDark ? '#fff' : '#000',
      textAlign: 'center',
    },

    categoryNameSelected: {
      color: '#007AFF',
      fontWeight: '600',
    },

    modalFooter: {
      padding: 20,
      borderTopWidth: 1,
      borderTopColor: isDark ? '#333' : '#e0e0e0',
    },

    saveButton: {
      backgroundColor: '#007AFF',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderRadius: 12,
      gap: 8,
    },

    saveButtonDisabled: {
      backgroundColor: isDark ? '#444' : '#ccc',
    },

    saveButtonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },

    savingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      gap: 8,
    },

    savingText: {
      fontSize: 16,
      color: isDark ? '#fff' : '#000',
    },
  });
};

export default GlobalStyles;