import React, { createContext, useState, useEffect, useContext } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ✅ EXPORT the context
export const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const colorScheme = Appearance.getColorScheme(); // 'light' or 'dark'
  const [theme, setTheme] = useState(colorScheme || "light");

  useEffect(() => {
    AsyncStorage.getItem("theme").then((stored) => {
      if (stored) setTheme(stored);
    });
  }, []);

  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    await AsyncStorage.setItem("theme", newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ✅ Optional hook (recommended usage)
export function useTheme() {
  return useContext(ThemeContext);
}