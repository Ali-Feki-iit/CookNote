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
import { getLocalRecipeImage } from "@/utils/recipeImages"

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

    const hasUserPhoto =
        recipe.image.startsWith("file://") || recipe.image.startsWith("content://")
    const bundledImage = hasUserPhoto ? null : getLocalRecipeImage(recipe.image)
    const imageSource = hasUserPhoto ? { uri: recipe.image } : bundledImage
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
                    opacity: pressed ? 0.92 : 1,
                },
            ]}
        >
            <View style={styles.imageWrapper}>
                {imageSource ? (
                    <Image source={imageSource} style={styles.image} resizeMode="cover" />
                ) : (
                    <View style={[styles.image, styles.fallbackBanner, { backgroundColor: visual.bg }]}>
                        <AtomText style={styles.emoji}>{visual.emoji}</AtomText>
                        <AtomText variant="caption" style={styles.bannerLabel}>
                            {CATEGORY_LABELS[recipe.category]}
                        </AtomText>
                    </View>
                )}

                <View style={[styles.topOverlay, { padding: spacing.sm }]}>
                    <AtomBadge label={CATEGORY_LABELS[recipe.category]} tone="primary" />

                    {onToggleFavorite ? (
                        <Pressable
                            onPress={onToggleFavorite}
                            hitSlop={8}
                            style={styles.favoritePill}
                        >
                            <AtomText style={styles.heart}>{isFavorite ? "❤️" : "🤍"}</AtomText>
                        </Pressable>
                    ) : null}
                </View>
            </View>

            <View style={{ padding: spacing.md, gap: spacing.xs + 2 }}>
                <AtomText variant="subtitle" numberOfLines={2}>
                    {recipe.title}
                </AtomText>
                <AtomText variant="caption" muted>
                    ⏱ {recipe.durationMin} min • {DIFFICULTY_LABELS[recipe.difficulty]} •{" "}
                    {recipe.servings} pers.
                </AtomText>
            </View>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    card: {
        borderWidth: 1,
        overflow: "hidden",
        elevation: 3,
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
    },
    imageWrapper: {
        position: "relative",
        width: "100%",
        height: 175,
    },
    image: {
        width: "100%",
        height: 175,
    },
    fallbackBanner: {
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
    },
    emoji: {
        fontSize: 42,
        lineHeight: 48,
    },
    bannerLabel: {
        color: "#1C1917",
        fontWeight: "600",
    },
    topOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    favoritePill: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "rgba(0, 0, 0, 0.42)",
        alignItems: "center",
        justifyContent: "center",
    },
    heart: {
        fontSize: 18,
        lineHeight: 22,
    },
})

export default RecipeCard
