"use client";

import { useTheme } from "next-themes";

export function useChartTheme() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return {
    isDark,
    gridStroke: isDark ? "#334155" : "#E2E8F0",
    tickFill: isDark ? "#94A3B8" : "#64748B",
    tooltipContentStyle: {
      borderRadius: "12px",
      border: `1px solid ${isDark ? "#334155" : "#E2E8F0"}`,
      backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
      color: isDark ? "#F8FAFC" : "#1E293B",
      fontSize: "12px",
    },
    tooltipLabelStyle: { color: isDark ? "#F8FAFC" : "#1E293B" },
    tooltipItemStyle: { color: isDark ? "#E2E8F0" : "#334155" },
    legendStyle: { fontSize: "12px", color: isDark ? "#CBD5E1" : "#334155" },
  };
}
