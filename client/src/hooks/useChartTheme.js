import { useTheme } from "../context/ThemeContext";

// Colours for Recharts, so charts follow the light/dark theme
export default function useChartTheme() {
  const { isDark } = useTheme();
  return {
    grid: isDark ? "#243049" : "#e5e7eb",
    text: isDark ? "#9aa4bd" : "#6b7280",
    primary: "#6366f1",
    tooltip: {
      backgroundColor: isDark ? "#19223a" : "#ffffff",
      border: `1px solid ${isDark ? "#243049" : "#e5e7eb"}`,
      borderRadius: 10,
      boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
      color: isDark ? "#e7eaf3" : "#111827",
      fontSize: 13,
    },
  };
}