import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp } from "@react-navigation/native-stack"
import React, { useCallback, useMemo } from "react"
import {
    Alert,
    Pressable,
    SectionList,
    type SectionListRenderItem,
    StyleSheet,
    View,
} from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomBadge from "@/components/atoms/AtomBadge"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import AppLayout from "@/components/templates/AppLayout"
import type { PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useShoppingProgress, useShoppingStore } from "@/store/useShoppingStore"
import { useTheme } from "@/theme/ThemeContext"
import type { ShoppingItem } from "@/types/shopping.types"
import { formatQuantity } from "@/utils/scaleQuantity"

type ShoppingSection = {
    recipeId: string
    title: string
    data: ShoppingItem[]
}

const EMPTY_ITEMS: ShoppingItem[] = []

function ShoppingScreen() {
    const rootNavigation = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const { itemsByUser, toggleItem, removeChecked, clearAll } = useShoppingStore(
        useShallow((s) => ({
            itemsByUser: s.itemsByUser,
            toggleItem: s.toggleItem,
            removeChecked: s.removeChecked,
            clearAll: s.clearAll,
        })),
    )

    const items = currentUserId ? (itemsByUser[currentUserId] ?? EMPTY_ITEMS) : EMPTY_ITEMS
    const { checked, total } = useShoppingProgress(currentUserId)

    const sections = useMemo<ShoppingSection[]>(() => {
        const grouped = items.reduce<Record<string, ShoppingSection>>((acc, item) => {
            const existing = acc[item.recipeId]
            if (existing) {
                existing.data.push(item)
            } else {
                acc[item.recipeId] = {
                    recipeId: item.recipeId,
                    title: item.recipeTitle,
                    data: [item],
                }
            }
            return acc
        }, {})
        return Object.values(grouped)
    }, [items])

    const handleClearAll = () => {
        if (!currentUserId || total === 0) {
            return
        }
        Alert.alert(
            "Vider la liste",
            "Voulez-vous supprimer tous les articles de votre liste de courses ?",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Tout vider",
                    style: "destructive",
                    onPress: () => clearAll(currentUserId),
                },
            ],
        )
    }

    const renderSectionHeader = useCallback(
        ({ section }: { section: ShoppingSection }) => (
            <View
                style={[
                    styles.sectionHeader,
                    {
                        backgroundColor: colors.surfaceAlt,
                        borderRadius: radius.sm,
                        paddingHorizontal: spacing.sm + 4,
                        paddingVertical: spacing.xs + 2,
                        marginTop: spacing.sm,
                    },
                ]}
            >
                <AtomText variant="label" style={{ color: colors.primary }}>
                    {section.title}
                </AtomText>
            </View>
        ),
        [colors.primary, colors.surfaceAlt, radius.sm, spacing.sm, spacing.xs],
    )

    const renderItem = useCallback<SectionListRenderItem<ShoppingItem, ShoppingSection>>(
        ({ item }) => (
            <Pressable
                onPress={() => {
                    if (currentUserId) {
                        toggleItem(currentUserId, item.id)
                    }
                }}
                style={({ pressed }) => [
                    styles.itemRow,
                    {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                        padding: spacing.md,
                        opacity: pressed ? 0.85 : 1,
                    },
                ]}
            >
                <AtomText style={styles.checkbox}>{item.checked ? "☑" : "☐"}</AtomText>
                <AtomText
                    style={[
                        styles.itemName,
                        item.checked
                            ? { color: colors.textMuted, textDecorationLine: "line-through" }
                            : null,
                    ]}
                >
                    {item.name}
                </AtomText>
                <AtomText
                    variant="label"
                    style={{
                        color: item.checked ? colors.textMuted : colors.primary,
                        textDecorationLine: item.checked ? "line-through" : "none",
                    }}
                >
                    {formatQuantity(item.quantity)} {item.unit}
                </AtomText>
            </Pressable>
        ),
        [colors.border, colors.primary, colors.surface, colors.textMuted, currentUserId, radius.md, spacing.md, toggleItem],
    )

    return (
        <AppLayout
            title="Courses"
            rightActionLabel="Profil"
            onRightAction={() => rootNavigation.navigate("Profile")}
            scrollable={false}
        >
            <View style={[styles.container, { gap: spacing.sm }]}>
                <View style={styles.progressRow}>
                    <AtomBadge label={`${checked} / ${total} articles achetés`} tone="primary" />
                </View>

                <View style={[styles.actionsRow, { gap: spacing.sm }]}>
                    <AtomButton
                        label="Supprimer les cochés"
                        variant="secondary"
                        disabled={checked === 0}
                        onPress={() => {
                            if (currentUserId) {
                                removeChecked(currentUserId)
                            }
                        }}
                        style={styles.actionBtn}
                    />
                    <AtomButton
                        label="Tout vider"
                        variant="danger"
                        disabled={total === 0}
                        onPress={handleClearAll}
                        style={styles.actionBtn}
                    />
                </View>

                {total === 0 ? (
                    <StatusFeedback
                        kind="empty"
                        message="Ta liste de courses est vide. Ajoute des ingrédients depuis une recette !"
                    />
                ) : (
                    <SectionList
                        sections={sections}
                        keyExtractor={(item) => item.id}
                        renderSectionHeader={renderSectionHeader}
                        renderItem={renderItem}
                        contentContainerStyle={{ gap: spacing.xs, paddingBottom: spacing.lg }}
                        stickySectionHeadersEnabled={false}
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
    progressRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    actionsRow: {
        flexDirection: "row",
    },
    actionBtn: {
        flex: 1,
        minHeight: 40,
        paddingVertical: 8,
    },
    sectionHeader: {
        marginBottom: 2,
    },
    itemRow: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        gap: 10,
    },
    checkbox: {
        fontSize: 18,
        lineHeight: 22,
    },
    itemName: {
        flex: 1,
    },
})

export default ShoppingScreen
