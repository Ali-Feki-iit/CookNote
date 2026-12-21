import React from "react"
import { Pressable, StyleSheet, View } from "react-native"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

type AppHeaderProps = {
    title: string
    onBack?: () => void
    rightActionLabel?: string
    onRightAction?: () => void
}

function AppHeader(props: AppHeaderProps) {
    const { title, onBack, rightActionLabel, onRightAction } = props
    const { colors, spacing } = useTheme()

    return (
        <View
            style={[
                styles.header,
                {
                    backgroundColor: colors.surface,
                    borderBottomColor: colors.border,
                    paddingHorizontal: spacing.md,
                    paddingVertical: spacing.sm + 4,
                },
            ]}
        >
            <View style={styles.side}>
                {onBack ? (
                    <Pressable onPress={onBack} hitSlop={8}>
                        <AtomText variant="label" style={{ color: colors.primary }}>
                            ← Retour
                        </AtomText>
                    </Pressable>
                ) : null}
            </View>

            <AtomText variant="subtitle" numberOfLines={1} align="center" style={styles.title}>
                {title}
            </AtomText>

            <View style={[styles.side, styles.right]}>
                {rightActionLabel && onRightAction ? (
                    <Pressable onPress={onRightAction} hitSlop={8}>
                        <AtomText variant="label" style={{ color: colors.primary }}>
                            {rightActionLabel}
                        </AtomText>
                    </Pressable>
                ) : null}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
    },
    side: {
        minWidth: 68,
    },
    right: {
        alignItems: "flex-end",
    },
    title: {
        flex: 1,
    },
})

export default AppHeader