import type { TextStyle } from "react-native"

export type ThemeTypography = {
    title: TextStyle
    subtitle: TextStyle
    body: TextStyle
    label: TextStyle
    caption: TextStyle
}

export const typography: ThemeTypography = {
    title: {
        fontSize: 24,
        lineHeight: 32,
        fontWeight: "700",
    },
    subtitle: {
        fontSize: 18,
        lineHeight: 24,
        fontWeight: "600",
    },
    body: {
        fontSize: 15,
        lineHeight: 22,
        fontWeight: "400",
    },
    label: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: "600",
    },
    caption: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: "400",
    },
}
