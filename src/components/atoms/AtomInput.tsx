import React, { useState } from "react"
import { StyleSheet, TextInput, View, type TextInputProps } from "react-native"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

type AtomInputProps = TextInputProps & {
    label?: string
    error?: string
    rightElement?: React.ReactNode
}

function AtomInput(props: AtomInputProps) {
    const { label, error, rightElement, style, ...rest } = props
    const { colors, radius, spacing } = useTheme()
    const [focused, setFocused] = useState(false)

    const borderColor = error ? colors.danger : focused ? colors.primary : colors.border

    return (
        <View style={{ gap: spacing.xs }}>
            {label ? <AtomText variant="label">{label}</AtomText> : null}
            <View
                style={[
                    styles.inputWrapper,
                    {
                        backgroundColor: colors.surface,
                        borderColor,
                        borderRadius: radius.md,
                        paddingHorizontal: spacing.md,
                    },
                ]}
            >
                <TextInput
                    placeholderTextColor={colors.textMuted}
                    onFocus={(e) => {
                        setFocused(true)
                        rest.onFocus?.(e)
                    }}
                    onBlur={(e) => {
                        setFocused(false)
                        rest.onBlur?.(e)
                    }}
                    style={[styles.input, { color: colors.text }, style]}
                    {...rest}
                />
                {rightElement}
            </View>
            {error ? <AtomText variant="error">{error}</AtomText> : null}
        </View>
    )
}

const styles = StyleSheet.create({
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1.5,
        minHeight: 46,
    },
    input: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 10,
    },
})

export default AtomInput