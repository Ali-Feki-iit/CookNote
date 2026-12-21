import React from "react"
import { Image, Pressable, StyleSheet, View } from "react-native"
import AtomBadge from "@/components/atoms/AtomBadge"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"
import {
    CATEGORY_LABELS,
    DIFFICULTY_LABELS,
    type Category,
    type Recipe,
} from "@/types/recipe.types"

type RecipeCardProps = {
    recipe: Recipe
    onPress: () => void
    isFavorite?: boolean
    onToggleFavorite?: () => void
}

const CATEGORY_VISUALS: Record<Category, { emoji: string; bg: string }> = {
    entree: { emoji: "🥗", bg: "#DCFCE7" },
    plat: { emoji: "🍝", bg: "#FEF3C7" },
    dessert: { emoji: "🍰", bg: "#FCE7F3" },
    "petit-dej": { emoji: "🥐", bg: "#E0F2FE" },
    snack: { emoji: "🥪", bg: "#EDE9FE" },
}

function RecipeCard(props: RecipeCardProps) {
    const { recipe, onPress, isFavorite = false, onToggleFavorite } = props
    const { colors, radius, spacing } = useTheme()

    const hasLocalImage =
        recipe.image.startsWith("file://") || recipe.image.startsWith("content://")
    const visual = CATEGORY_VISUALS[recipe.category]

    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.card,
                {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                    opacity: pressed ? 0.9 : 1,
                },
            ]}
        >
            {hasLocalImage ? (
                <Image source={{ uri: recipe.image }} style={styles.banner} resizeMode="cover" />
            ) : (
                <View style={[styles.banner, { backgroundColor: visual.bg }]}>
                    <AtomText style={styles.emoji}>{visual.emoji}</AtomText>
                    <AtomText variant="caption" style={styles.bannerLabel}>
                        {CATEGORY_LABELS[recipe.category]}
                    </AtomText>
                </View>
            )}

            <View style={{ padding: spacing.md, gap: spacing.sm }}>
                <View style={styles.headerRow}>
                    <AtomText variant="subtitle" numberOfLines={2} style={styles.title}>
                        {recipe.title}
                    </AtomText>
                    {onToggleFavorite ? (
                        <Pressable onPress={onToggleFavorite} hitSlop={8}>
                            <AtomText style={styles.heart}>{isFavorite ? "❤️" : "🤍"}</AtomText>
                        </Pressable>
                    ) : null}
                </View>

                <View style={[styles.badgesRow, { gap: spacing.xs }]}>
                    <AtomBadge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
                    <AtomBadge label={DIFFICULTY_LABELS[recipe.difficulty]} />
                    <AtomBadge label={`${recipe.durationMin} min`} />
                </View>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        overflow: "hidden",
    },
    banner: {
        height: 112,
        width: "100%",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    emoji: {
        fontSize: 36,
        lineHeight: 42,
    },
    bannerLabel: {
        color: "#1C1917",
        fontWeight: "600",
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
    },
    title: {
        flex: 1,
    },
    heart: {
        fontSize: 20,
        lineHeight: 24,
    },
    badgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
})

export default RecipeCard
