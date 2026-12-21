import React from "react"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"

type StatusFeedbackProps = {
    kind: "loading" | "empty" | "error"
    message?: string
    onRetry?: () => void
}

function StatusFeedback(props: StatusFeedbackProps) {
    const { kind, message, onRetry } = props
    const { colors, spacing } = useTheme()

    if (kind === "loading") {
        return (
            <View style={[styles.center, { gap: spacing.sm }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <AtomText muted>{message ?? "Chargement..."}</AtomText>
            </View>
        )
    }

    if (kind === "error") {
        return (
            <View style={[styles.center, { gap: spacing.md, padding: spacing.lg }]}>
                <AtomText variant="subtitle" align="center">
                    Une erreur est survenue
                </AtomText>
                <AtomText muted align="center">
                    {message ?? "Impossible de charger les données."}
                </AtomText>
                {onRetry ? <AtomButton label="Réessayer" onPress={onRetry} /> : null}
            </View>
        )
    }

    return (
        <View style={[styles.center, { gap: spacing.sm, padding: spacing.lg }]}>
            <AtomText muted align="center">
                {message ?? "Aucun élément à afficher."}
            </AtomText>
        </View>
    )
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 32,
    },
})

export default StatusFeedback