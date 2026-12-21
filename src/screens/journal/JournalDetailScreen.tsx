import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useMemo } from "react"
import { Alert, Image, StyleSheet, View } from "react-native"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import RatingStars from "@/components/molecules/RatingStars"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import AppLayout from "@/components/templates/AppLayout"
import type { JournalStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useJournalStore, useUserJournalEntries } from "@/store/useJournalStore"
import { useTheme } from "@/theme/ThemeContext"

type Props = NativeStackScreenProps<JournalStackParamList, "JournalDetail">

function JournalDetailScreen(props: Props) {
    const { route, navigation } = props
    const { entryId } = route.params
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const entries = useUserJournalEntries(currentUserId)
    const deleteEntry = useJournalStore((s) => s.deleteEntry)

    const entry = useMemo(
        () => entries.find((item) => item.id === entryId),
        [entries, entryId],
    )

    const handleDelete = () => {
        if (!currentUserId || !entry) {
            return
        }
        Alert.alert(
            "Supprimer l'entrée",
            "Voulez-vous supprimer cette entrée du carnet ?",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: () => {
                        deleteEntry(currentUserId, entry.id)
                        navigation.goBack()
                    },
                },
            ],
        )
    }

    return (
        <AppLayout
            title={entry?.recipeTitle ?? "Détail du carnet"}
            onBack={() => navigation.goBack()}
            scrollable
        >
            {!entry ? (
                <StatusFeedback kind="empty" message="Entrée introuvable." />
            ) : (
                <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
                    <Image
                        source={{ uri: entry.photoUri }}
                        style={[styles.hero, { borderRadius: radius.lg }]}
                        resizeMode="cover"
                    />

                    <AtomText variant="title">{entry.recipeTitle}</AtomText>
                    <AtomText variant="caption" muted>
                        Réalisé le {entry.date}
                    </AtomText>

                    <RatingStars rating={entry.rating} size={28} />

                    <View
                        style={[
                            styles.commentBox,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                            },
                        ]}
                    >
                        <AtomText>{entry.comment || "Aucun commentaire."}</AtomText>
                    </View>

                    <AtomButton
                        label="Retour au carnet"
                        variant="secondary"
                        onPress={() => navigation.goBack()}
                    />

                    <AtomButton
                        label="Supprimer l'entrée"
                        variant="danger"
                        onPress={handleDelete}
                    />
                </View>
            )}
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    hero: {
        width: "100%",
        height: 240,
    },
    commentBox: {
        borderWidth: 1,
    },
})

export default JournalDetailScreen
