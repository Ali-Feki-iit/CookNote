export type ThemeMode = "light" | "dark"

export type ThemeColors = {
    background: string
    surface: string
    surfaceAlt: string
    text: string
    textMuted: string
    primary: string
    primaryText: string
    border: string
    success: string
    warning: string
    danger: string
}

export const lightColors: ThemeColors = {
    background: "#F8F7F4",
    surface: "#FFFFFF",
    surfaceAlt: "#F0EDE6",
    text: "#1C1917",
    textMuted: "#78716C",
    primary: "#D97706",
    primaryText: "#FFFFFF",
    border: "#E7E5E4",
    success: "#16A34A",
    warning: "#F59E0B",
    danger: "#DC2626",
}

export const darkColors: ThemeColors = {
    background: "#121212",
    surface: "#1E1E1E",
    surfaceAlt: "#2A2A2A",
    text: "#F5F5F4",
    textMuted: "#A8A29E",
    primary: "#F59E0B",
    primaryText: "#1C1917",
    border: "#333333",
    success: "#22C55E",
    warning: "#FBBF24",
    danger: "#EF4444",
}
