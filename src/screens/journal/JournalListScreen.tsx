import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useMemo } from "react"
import { FlatList, Image, type ListRenderItem, Pressable, StyleSheet, View } from "react-native"
import AtomBadge from "@/components/atoms/AtomBadge"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import RatingStars from "@/components/molecules/RatingStars"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import AppLayout from "@/components/templates/AppLayout"
import type { JournalStackParamList, PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useJournalStats, useUserJournalEntries } from "@/store/useJournalStore"
import { useTheme } from "@/theme/ThemeContext"
import type { JournalEntry } from "@/types/journal.types"

type Props = NativeStackScreenProps<JournalStackParamList, "JournalHome">

function JournalListScreen(props: Props) {
    const { navigation } = props
    const rootNavigation = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const entries = useUserJournalEntries(currentUserId)
    const { count, averageRating } = useJournalStats(currentUserId)

    const sortedEntries = useMemo(
        () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
        [entries],
    )

    const renderItem = useCallback<ListRenderItem<JournalEntry>>(
        ({ item }) => (
            <Pressable
                onPress={() => navigation.navigate("JournalDetail", { entryId: item.id })}
                style={({ pressed }) => [
                    styles.card,
                    {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radius.lg,
                        padding: spacing.sm + 4,
                        gap: spacing.md,
                        opacity: pressed ? 0.9 : 1,
                    },
                ]}
            >
                <Image
                    source={{ uri: item.photoUri }}
                    style={[styles.thumbnail, { borderRadius: radius.md }]}
                    resizeMode="cover"
                />
                <View style={[styles.cardBody, { gap: 4 }]}>
                    <AtomText variant="subtitle" numberOfLines={1}>
                        {item.recipeTitle}
                    </AtomText>
                    <AtomText variant="caption" muted>
                        📅 {item.date}
                    </AtomText>
                    <RatingStars rating={item.rating} size={16} />
                    {item.comment ? (
                        <AtomText variant="caption" numberOfLines={2} muted>
                            {item.comment}
                        </AtomText>
                    ) : null}
                </View>
            </Pressable>
        ),
        [colors.border, colors.surface, navigation, radius.lg, radius.md, spacing.md, spacing.sm],
    )

    return (
        <AppLayout
            title="Carnet"
            rightActionLabel="Profil"
            onRightAction={() => rootNavigation.navigate("Profile")}
            scrollable={false}
        >
            <View style={[styles.container, { gap: spacing.md }]}>
                <View style={styles.statsRow}>
                    <AtomBadge
                        label={`🍽️ ${count} plat(s) réalisé(s) • ⭐ ${averageRating} / 5`}
                        tone="primary"
                    />
                </View>

                <View style={[styles.actionsRow, { gap: spacing.sm }]}>
                    <AtomButton
                        label="+ Nouvelle entrée"
                        onPress={() => navigation.navigate("NewJournalEntry", {})}
                        style={styles.actionBtn}
                    />
                    <AtomButton
                        label="Scanner un QR"
                        variant="secondary"
                        onPress={() => rootNavigation.navigate("QRScannerModal")}
                        style={styles.actionBtn}
                    />
                </View>

                {entries.length === 0 ? (
                    <StatusFeedback
                        kind="empty"
                        message="Ton carnet culinaire est vide. Ajoute une photo de ton premier plat !"
                    />
                ) : (
                    <FlatList
                        data={sortedEntries}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        contentContainerStyle={{ gap: spacing.sm + 2, paddingBottom: spacing.lg }}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    statsRow: {
        flexDirection: "row",
    },
    actionsRow: {
        flexDirection: "row",
    },
    actionBtn: {
        flex: 1,
        minHeight: 44,
        paddingVertical: 8,
    },
    card: {
        flexDirection: "row",
        borderWidth: 1,
        alignItems: "center",
    },
    thumbnail: {
        width: 88,
        height: 88,
    },
    cardBody: {
        flex: 1,
    },
})

export default JournalListScreen
