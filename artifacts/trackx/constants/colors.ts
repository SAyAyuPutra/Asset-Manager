const colors = {
  light: {
    text: "#0f1f1c",
    tint: "#047857",

    background: "#ffffff",
    foreground: "#0f1f1c",

    card: "#f8faf9",
    cardForeground: "#0f1f1c",

    primary: "#047857",
    primaryForeground: "#ffffff",

    secondary: "#ecfdf5",
    secondaryForeground: "#064e3b",

    muted: "#f1f5f4",
    mutedForeground: "#6b7280",

    accent: "#d1fae5",
    accentForeground: "#064e3b",

    destructive: "#dc2626",
    destructiveForeground: "#ffffff",

    border: "#e5e7eb",
    input: "#e5e7eb",

    circleEmpty: "#f1f5f4",
    circleEmptyBorder: "#e5e7eb",
    circleEmptyText: "#9ca3af",
    selectionRing: "#047857",
    overlay: "rgba(15, 31, 28, 0.5)",
  },

  dark: {
    text: "#f0fdf4",
    tint: "#10b981",

    background: "#0a0f0e",
    foreground: "#f0fdf4",

    card: "#111817",
    cardForeground: "#f0fdf4",

    primary: "#10b981",
    primaryForeground: "#04221b",

    secondary: "#1a2422",
    secondaryForeground: "#d1fae5",

    muted: "#1a2422",
    mutedForeground: "#9ca3af",

    accent: "#1a2e28",
    accentForeground: "#6ee7b7",

    destructive: "#ef4444",
    destructiveForeground: "#ffffff",

    border: "#1f2a28",
    input: "#1f2a28",

    circleEmpty: "#161e1c",
    circleEmptyBorder: "#1f2a28",
    circleEmptyText: "#4b5563",
    selectionRing: "#10b981",
    overlay: "rgba(0, 0, 0, 0.6)",
  },

  radius: 12,
};

export const CATEGORY_COLORS = [
  "#10b981",
  "#3b82f6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#06b6d4",
  "#84cc16",
  "#a855f7",
  "#eab308",
  "#0ea5e9",
  "#dc2626",
  "#22c55e",
  "#6366f1",
] as const;

export default colors;
