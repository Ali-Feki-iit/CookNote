import React from "react"
import { Text, type TextProps } from "react-native"
import { useTheme } from "@/theme/ThemeContext"

export type AtomTextVariant = "title" | "subtitle" | "body" | "label" | "caption" | "error"

type AtomTextProps = TextProps & {
    variant?: AtomTextVariant
    muted?: boolean
    align?: "left" | "center" | "right"
    children: React.ReactNode
}

function AtomText(props: AtomTextProps) {
    const { variant = "body", muted = false, align = "left", style, children, ...rest } = props
    const { colors, typography } = useTheme()

    const textStyle = variant === "error" ? typography.caption : typography[variant]
    const color =
        variant === "error" ? colors.danger : muted ? colors.textMuted : colors.text

    return (
        <Text
            style={[textStyle, { color, textAlign: align }, style]}
            {...rest}
        >
            {children}
        </Text>
    )
}

export default AtomText