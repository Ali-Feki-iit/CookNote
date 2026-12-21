import React from "react"
import { StyleSheet, View } from "react-native"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

export type AtomBadgeTone = "default" | "primary" | "success" | "warning" | "danger"

type AtomBadgeProps = {
    label: string
    tone?: AtomBadgeTone
}

function AtomBadge(props: AtomBadgeProps) {
    const { label, tone = "default" } = props
    const { colors, radius, spacing } = useTheme()

    const bg =
        tone === "primary"
            ? colors.primary
            : tone === "success"
              ? colors.success
              : tone === "warning"
                ? colors.warning
                : tone === "danger"
                  ? colors.danger
                  : colors.surfaceAlt

    const textColor = tone === "default" ? colors.text : colors.primaryText

    return (
        <View
            style={[
                styles.badge,
                {
                    backgroundColor: bg,
                    borderRadius: radius.full,
                    paddingHorizontal: spacing.sm + 2,
                    paddingVertical: spacing.xs,
                },
            ]}
        >
            <AtomText variant="caption" style={{ color: textColor, fontWeight: "600" }}>
                {label}
            </AtomText>
        </View>
    )
}

const styles = StyleSheet.create({
    badge: {
        alignSelf: "flex-start",
    },
})

export default AtomBadge