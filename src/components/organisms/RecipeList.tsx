import React, { useCallback } from "react"
import { FlatList, type ListRenderItem, StyleSheet, View } from "react-native"
import RecipeCard from "@/components/molecules/RecipeCard"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import { useAuthStore } from "@/store/useAuthStore"
import { useFavoritesStore, useUserFavoriteIds } from "@/store/useFavoritesStore"
import type { AsyncStatus } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"
import type { Recipe } from "@/types/recipe.types"

type RecipeListProps = {
    recipes: Recipe[]
    status: AsyncStatus
    error: string | null
    onRetry?: () => void
    onSelectRecipe: (recipeId: string) => void
    emptyMessage?: string
    ListHeaderComponent?: React.ReactElement
}

function RecipeList(props: RecipeListProps) {
    const {
        recipes,
        status,
        error,
        onRetry,
        onSelectRecipe,
        emptyMessage = "Aucune recette trouvée.",
        ListHeaderComponent,
    } = props
    const { spacing } = useTheme()
    const currentUserId = useAuthStore((s) => s.currentUserId)
    const favoriteIds = useUserFavoriteIds(currentUserId)
    const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)

    const keyExtractor = useCallback((item: Recipe) => item.id, [])

    const renderItem = useCallback<ListRenderItem<Recipe>>(
        ({ item }) => (
            <RecipeCard
                recipe={item}
                onPress={() => onSelectRecipe(item.id)}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={
                    currentUserId ? () => toggleFavorite(currentUserId, item.id) : undefined
                }
            />
        ),
        [currentUserId, favoriteIds, onSelectRecipe, toggleFavorite],
    )

    if (status === "loading" && recipes.length === 0) {
        return (
            <View style={styles.flex}>
                {ListHeaderComponent}
                <StatusFeedback kind="loading" message="Chargement des recettes..." />
            </View>
        )
    }

    if (status === "error" && recipes.length === 0) {
        return (
            <View style={styles.flex}>
                {ListHeaderComponent}
                <StatusFeedback
                    kind="error"
                    message={error ?? "Impossible de charger les recettes."}
                    onRetry={onRetry}
                />
            </View>
        )
    }

    return (
        <FlatList
            data={recipes}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={<StatusFeedback kind="empty" message={emptyMessage} />}
            contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.lg }}
            showsVerticalScrollIndicator={false}
        />
    )
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
})

export default RecipeList
