import React from "react"
import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from "react-native"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

export type AtomButtonVariant = "primary" | "secondary" | "danger" | "ghost"

type AtomButtonProps = {
    label: string
    onPress: () => void
    variant?: AtomButtonVariant
    loading?: boolean
    disabled?: boolean
    style?: ViewStyle
}

function AtomButton(props: AtomButtonProps) {
    const {
        label,
        onPress,
        variant = "primary",
        loading = false,
        disabled = false,
        style,
    } = props
    const { colors, radius, spacing } = useTheme()

    const isDisabled = disabled || loading

    const backgroundColor =
        variant === "primary"
            ? colors.primary
            : variant === "danger"
              ? colors.danger
              : variant === "secondary"
                ? colors.surfaceAlt
                : "transparent"

    const textColor =
        variant === "primary" || variant === "danger"
            ? colors.primaryText
            : variant === "ghost"
              ? colors.primary
              : colors.text

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            style={({ pressed }) => [
                styles.base,
                {
                    backgroundColor,
                    borderRadius: radius.md,
                    paddingVertical: spacing.sm + 4,
                    paddingHorizontal: spacing.md,
                    opacity: isDisabled ? 0.5 : pressed ? 0.8 : 1,
                    borderWidth: variant === "secondary" ? 1 : 0,
                    borderColor: colors.border,
                },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator color={textColor} />
            ) : (
                <AtomText variant="label" style={{ color: textColor }}>
                    {label}
                </AtomText>
            )}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    base: {
        alignItems: "center",
        justifyContent: "center",
        minHeight: 46,
    },
})

export default AtomButton