import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useMemo } from "react"
import { Alert, StyleSheet, Switch, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import AppLayout from "@/components/templates/AppLayout"
import type { PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore, useCurrentUser } from "@/store/useAuthStore"
import { useFavoritesStore, useUserFavoriteIds } from "@/store/useFavoritesStore"
import { useJournalStats, useJournalStore } from "@/store/useJournalStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useShoppingStore } from "@/store/useShoppingStore"
import { useTheme } from "@/theme/ThemeContext"

type Props = NativeStackScreenProps<PrivateRootStackParamList, "Profile">

function getInitials(name: string | undefined): string {
    if (!name) {
        return "CN"
    }
    const parts = name.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) {
        return "CN"
    }
    if (parts.length === 1) {
        return (parts[0] ?? "CN").slice(0, 2).toUpperCase()
    }
    return `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase()
}

function ProfileScreen(props: Props) {
    const { navigation } = props
    const { colors, isDark, radius, spacing, toggleTheme } = useTheme()

    const user = useCurrentUser()
    const currentUserId = user?.id ?? null

    const { logout, deleteCurrentAccount } = useAuthStore(
        useShallow((s) => ({
            logout: s.logout,
            deleteCurrentAccount: s.deleteCurrentAccount,
        })),
    )

    const { customByUser, simulateErrors, toggleSimulateErrors, clearUserRecipes } =
        useRecipesStore(
            useShallow((s) => ({
                customByUser: s.customByUser,
                simulateErrors: s.simulateErrors,
                toggleSimulateErrors: s.toggleSimulateErrors,
                clearUserRecipes: s.clearUserRecipes,
            })),
        )

    const clearFavoritesData = useFavoritesStore((s) => s.clearUserData)
    const clearShoppingData = useShoppingStore((s) => s.clearUserData)
    const clearJournalData = useJournalStore((s) => s.clearUserData)

    const favoriteIds = useUserFavoriteIds(currentUserId)
    const journalStats = useJournalStats(currentUserId)

    const customRecipesCount = useMemo(() => {
        if (!currentUserId) {
            return 0
        }
        return (customByUser[currentUserId] ?? []).length
    }, [currentUserId, customByUser])

    const handleDeleteAccount = () => {
        Alert.alert(
            "Supprimer mon compte",
            "Cette action supprimera définitivement votre compte local, vos recettes créées, vos favoris, votre liste de courses et votre carnet.",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: () => {
                        const deletedUserId = deleteCurrentAccount()
                        if (deletedUserId) {
                            clearUserRecipes(deletedUserId)
                            clearFavoritesData(deletedUserId)
                            clearShoppingData(deletedUserId)
                            clearJournalData(deletedUserId)
                        }
                    },
                },
            ],
        )
    }

    const statItems = [
        { icon: "❤️", label: "Favoris", value: String(favoriteIds.length) },
        { icon: "📝", label: "Recettes créées", value: String(customRecipesCount) },
        { icon: "🍽️", label: "Plats réalisés", value: String(journalStats.count) },
        {
            icon: "⭐",
            label: "Note moyenne",
            value: journalStats.count > 0 ? `${journalStats.averageRating} / 5` : "—",
        },
    ]

    return (
        <AppLayout title="Profil" onBack={() => navigation.goBack()} scrollable>
            <View style={{ gap: spacing.lg, paddingBottom: spacing.xl }}>
                <View
                    style={[
                        styles.identityCard,
                        {
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            borderRadius: radius.lg,
                            padding: spacing.md,
                            gap: spacing.md,
                        },
                    ]}
                >
                    <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                        <AtomText variant="subtitle" style={{ color: colors.primaryText }}>
                            {getInitials(user?.name)}
                        </AtomText>
                    </View>
                    <View style={styles.flex}>
                        <AtomText variant="title">{user?.name ?? "Utilisateur"}</AtomText>
                        <AtomText muted>{user?.email ?? ""}</AtomText>
                    </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Apparence</AtomText>
                    <View
                        style={[
                            styles.switchCard,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                            },
                        ]}
                    >
                        <View style={styles.flex}>
                            <AtomText variant="label">Thème sombre</AtomText>
                            <AtomText variant="caption" muted>
                                {isDark ? "Mode sombre activé" : "Mode clair activé"}
                            </AtomText>
                        </View>
                        <Switch
                            value={isDark}
                            onValueChange={toggleTheme}
                            trackColor={{ false: colors.border, true: colors.primary }}
                        />
                    </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Statistiques</AtomText>
                    <View style={[styles.statsGrid, { gap: spacing.sm }]}>
                        {statItems.map((stat) => (
                            <View
                                key={stat.label}
                                style={[
                                    styles.statCard,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: colors.border,
                                        borderRadius: radius.md,
                                        padding: spacing.md,
                                        gap: spacing.xs,
                                    },
                                ]}
                            >
                                <AtomText style={styles.statIcon}>{stat.icon}</AtomText>
                                <AtomText variant="title" style={{ color: colors.primary }}>
                                    {stat.value}
                                </AtomText>
                                <AtomText variant="caption" muted>
                                    {stat.label}
                                </AtomText>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Mode développement</AtomText>
                    <View
                        style={[
                            styles.switchCard,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                            },
                        ]}
                    >
                        <View style={[styles.flex, { paddingRight: spacing.sm }]}>
                            <AtomText variant="label">Simuler des erreurs (1 requête sur 3)</AtomText>
                            <AtomText variant="caption" muted>
                                Active des rejets aléatoires sur le catalogue pour tester les
                                boutons Réessayer.
                            </AtomText>
                        </View>
                        <Switch
                            value={simulateErrors}
                            onValueChange={toggleSimulateErrors}
                            trackColor={{ false: colors.border, true: colors.primary }}
                        />
                    </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Compte</AtomText>
                    <AtomButton label="Se déconnecter" variant="secondary" onPress={logout} />
                    <AtomButton
                        label="Supprimer mon compte et mes données"
                        variant="danger"
                        onPress={handleDeleteAccount}
                    />
                </View>
            </View>
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    identityCard: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    switchCard: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
    },
    statsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    statCard: {
        width: "48%",
        borderWidth: 1,
    },
    statIcon: {
        fontSize: 20,
        lineHeight: 24,
    },
})

export default ProfileScreen
