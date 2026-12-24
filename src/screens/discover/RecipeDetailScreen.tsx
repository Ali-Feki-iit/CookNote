import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Alert, Image, Pressable, StyleSheet, View } from "react-native"
import AtomBadge from "@/components/atoms/AtomBadge"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import AppLayout from "@/components/templates/AppLayout"
import type { DiscoverStackParamList, MyRecipesStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useFavoritesStore, useIsFavorite } from "@/store/useFavoritesStore"
import { useRecipesStore, type AsyncStatus } from "@/store/useRecipesStore"
import { useShoppingStore } from "@/store/useShoppingStore"
import { useTheme } from "@/theme/ThemeContext"
import {
    CATEGORY_LABELS,
    DIFFICULTY_LABELS,
    type Category,
    type Recipe,
} from "@/types/recipe.types"
import { getLocalRecipeImage } from "@/utils/recipeImages"
import { formatQuantity, scaleQuantity } from "@/utils/scaleQuantity"

type Props =
    | NativeStackScreenProps<DiscoverStackParamList, "RecipeDetail">
    | NativeStackScreenProps<MyRecipesStackParamList, "RecipeDetail">

const CATEGORY_VISUALS: Record<Category, { emoji: string; bg: string }> = {
    entree: { emoji: "🥗", bg: "#DCFCE7" },
    plat: { emoji: "🍝", bg: "#FEF3C7" },
    dessert: { emoji: "🍰", bg: "#FCE7F3" },
    "petit-dej": { emoji: "🥐", bg: "#E0F2FE" },
    snack: { emoji: "🥪", bg: "#EDE9FE" },
}

function RecipeDetailScreen(props: Props) {
    const { route, navigation } = props
    const { recipeId } = route.params
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const fetchRecipeById = useRecipesStore((s) => s.fetchRecipeById)
    const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)
    const isFavorite = useIsFavorite(currentUserId, recipeId)
    const addFromRecipe = useShoppingStore((s) => s.addFromRecipe)

    const [recipe, setRecipe] = useState<Recipe | null>(null)
    const [status, setStatus] = useState<AsyncStatus>("loading")
    const [error, setError] = useState<string | null>(null)
    const [servings, setServings] = useState<number>(2)

    const loadRecipe = useCallback(async () => {
        setStatus("loading")
        setError(null)
        try {
            const loaded = await fetchRecipeById(recipeId, currentUserId)
            setRecipe(loaded)
            setServings(Math.min(8, Math.max(1, loaded.servings)))
            setStatus("success")
        } catch (err) {
            setStatus("error")
            setError(err instanceof Error ? err.message : "Impossible de charger la recette.")
        }
    }, [currentUserId, fetchRecipeById, recipeId])

    useEffect(() => {
        loadRecipe()
    }, [loadRecipe])

    const scaledIngredients = useMemo(() => {
        if (!recipe) {
            return []
        }
        return recipe.ingredients.map((ing) => ({
            ...ing,
            scaledDisplay: formatQuantity(scaleQuantity(ing.quantity, recipe.servings, servings)),
        }))
    }, [recipe, servings])

    const handleAddShopping = () => {
        if (!recipe || !currentUserId) {
            return
        }
        addFromRecipe(currentUserId, recipe, servings)
        Alert.alert(
            "Liste de courses",
            `${recipe.ingredients.length} ingrédient(s) ajouté(s) pour ${servings} personne(s).`,
        )
    }

    const heroSource = useMemo(() => {
        if (!recipe) {
            return null
        }
        if (recipe.image.startsWith("file://") || recipe.image.startsWith("content://")) {
            return { uri: recipe.image }
        }
        return getLocalRecipeImage(recipe.image)
    }, [recipe])

    return (
        <AppLayout
            title={recipe?.title ?? "Détail recette"}
            onBack={() => navigation.goBack()}
            scrollable
        >
            {status === "loading" ? (
                <StatusFeedback kind="loading" message="Chargement de la recette..." />
            ) : status === "error" || !recipe ? (
                <StatusFeedback
                    kind="error"
                    message={error ?? "Recette introuvable."}
                    onRetry={loadRecipe}
                />
            ) : (
                <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
                    <View style={[styles.heroWrapper, { borderRadius: radius.lg }]}>
                        {heroSource ? (
                            <Image source={heroSource} style={styles.hero} resizeMode="cover" />
                        ) : (
                            <View
                                style={[
                                    styles.hero,
                                    styles.heroFallback,
                                    { backgroundColor: CATEGORY_VISUALS[recipe.category].bg },
                                ]}
                            >
                                <AtomText style={styles.heroEmoji}>
                                    {CATEGORY_VISUALS[recipe.category].emoji}
                                </AtomText>
                                <AtomText variant="label" style={styles.heroLabel}>
                                    {CATEGORY_LABELS[recipe.category]}
                                </AtomText>
                            </View>
                        )}

                        {currentUserId ? (
                            <Pressable
                                onPress={() => toggleFavorite(currentUserId, recipe.id)}
                                hitSlop={8}
                                style={styles.heroFavoriteBtn}
                            >
                                <AtomText style={styles.heart}>
                                    {isFavorite ? "❤️" : "🤍"}
                                </AtomText>
                            </Pressable>
                        ) : null}
                    </View>

                    <View
                        style={[
                            styles.contentCard,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.lg,
                                padding: spacing.md,
                                gap: spacing.md,
                            },
                        ]}
                    >
                        <AtomText variant="title">{recipe.title}</AtomText>

                        <View style={[styles.badgesRow, { gap: spacing.xs }]}>
                            <AtomBadge label={`⏱ ${recipe.durationMin} min`} />
                            <AtomBadge label={DIFFICULTY_LABELS[recipe.difficulty]} />
                            <AtomBadge label={CATEGORY_LABELS[recipe.category]} tone="primary" />
                        </View>

                        <View
                            style={[
                                styles.servingsBox,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderRadius: radius.full,
                                    paddingVertical: spacing.xs + 2,
                                    paddingHorizontal: spacing.md,
                                },
                            ]}
                        >
                            <AtomText variant="label">Portions</AtomText>
                            <View style={[styles.stepperRow, { gap: spacing.sm }]}>
                                <Pressable
                                    onPress={() => setServings((prev) => Math.max(1, prev - 1))}
                                    disabled={servings <= 1}
                                    style={[
                                        styles.stepperBtn,
                                        {
                                            backgroundColor: colors.surface,
                                            borderColor: colors.border,
                                            opacity: servings <= 1 ? 0.4 : 1,
                                        },
                                    ]}
                                >
                                    <AtomText variant="subtitle">−</AtomText>
                                </Pressable>

                                <AtomText variant="label" style={styles.servingsLabel}>
                                    {servings} pers.
                                </AtomText>

                                <Pressable
                                    onPress={() => setServings((prev) => Math.min(8, prev + 1))}
                                    disabled={servings >= 8}
                                    style={[
                                        styles.stepperBtn,
                                        {
                                            backgroundColor: colors.surface,
                                            borderColor: colors.border,
                                            opacity: servings >= 8 ? 0.4 : 1,
                                        },
                                    ]}
                                >
                                    <AtomText variant="subtitle">+</AtomText>
                                </Pressable>
                            </View>
                        </View>
                    </View>

                    <View style={{ gap: spacing.sm }}>
                        <AtomText variant="subtitle">Ingrédients</AtomText>
                        <View
                            style={[
                                styles.ingredientsCard,
                                {
                                    backgroundColor: colors.surface,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    paddingHorizontal: spacing.md,
                                },
                            ]}
                        >
                            {scaledIngredients.map((ing, index) => (
                                <View
                                    key={`${ing.name}-${index}`}
                                    style={[
                                        styles.ingredientRow,
                                        {
                                            borderBottomColor: colors.border,
                                            borderBottomWidth:
                                                index < scaledIngredients.length - 1 ? 1 : 0,
                                            paddingVertical: spacing.sm + 2,
                                        },
                                    ]}
                                >
                                    <AtomText>{ing.name}</AtomText>
                                    <AtomText variant="label" style={{ color: colors.primary }}>
                                        {ing.scaledDisplay} {ing.unit}
                                    </AtomText>
                                </View>
                            ))}
                        </View>
                    </View>

                    <AtomButton
                        label="Ajouter à ma liste de courses"
                        onPress={handleAddShopping}
                    />

                    <View style={{ gap: spacing.sm }}>
                        <AtomText variant="subtitle">Préparation</AtomText>
                        {recipe.steps.map((step, index) => (
                            <View
                                key={`step-${index}`}
                                style={[
                                    styles.stepCard,
                                    {
                                        backgroundColor: colors.surface,
                                        borderColor: colors.border,
                                        borderRadius: radius.md,
                                        padding: spacing.md,
                                        gap: spacing.sm,
                                    },
                                ]}
                            >
                                <View
                                    style={[
                                        styles.stepNumberBadge,
                                        { backgroundColor: colors.primary },
                                    ]}
                                >
                                    <AtomText
                                        variant="label"
                                        style={{ color: colors.primaryText }}
                                    >
                                        {index + 1}
                                    </AtomText>
                                </View>
                                <AtomText style={styles.flex}>{step}</AtomText>
                            </View>
                        ))}
                    </View>
                </View>
            )}
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    heroWrapper: {
        position: "relative",
        width: "100%",
        height: 240,
        overflow: "hidden",
    },
    hero: {
        height: 240,
        width: "100%",
    },
    heroFallback: {
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
    },
    heroEmoji: {
        fontSize: 56,
        lineHeight: 64,
    },
    heroLabel: {
        color: "#1C1917",
    },
    heroFavoriteBtn: {
        position: "absolute",
        top: 12,
        right: 12,
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: "rgba(0, 0, 0, 0.45)",
        alignItems: "center",
        justifyContent: "center",
    },
    heart: {
        fontSize: 20,
        lineHeight: 24,
    },
    contentCard: {
        borderWidth: 1,
    },
    badgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    servingsBox: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    stepperRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    stepperBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    servingsLabel: {
        minWidth: 56,
        textAlign: "center",
    },
    ingredientsCard: {
        borderWidth: 1,
    },
    ingredientRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    stepCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        borderWidth: 1,
    },
    stepNumberBadge: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: "center",
        justifyContent: "center",
    },
})

export default RecipeDetailScreen
