import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useEffect } from "react"
import { useShallow } from "zustand/react/shallow"
import RecipeList from "@/components/organisms/RecipeList"
import AppLayout from "@/components/templates/AppLayout"
import type { DiscoverStackParamList } from "@/navigation/types"
import { useRecipesStore } from "@/store/useRecipesStore"

type Props = NativeStackScreenProps<DiscoverStackParamList, "CategoryRecipes">

function CategoryRecipesScreen(props: Props) {
    const { route, navigation } = props
    const { category, title } = route.params

    const { categoryRecipes, categoryStatus, categoryError, fetchByCategory } = useRecipesStore(
        useShallow((s) => ({
            categoryRecipes: s.categoryRecipes,
            categoryStatus: s.categoryStatus,
            categoryError: s.categoryError,
            fetchByCategory: s.fetchByCategory,
        })),
    )

    useEffect(() => {
        fetchByCategory(category)
    }, [category, fetchByCategory])

    const handleSelectRecipe = useCallback(
        (recipeId: string) => {
            navigation.navigate("RecipeDetail", { recipeId })
        },
        [navigation],
    )

    return (
        <AppLayout title={title} onBack={() => navigation.goBack()} scrollable={false}>
            <RecipeList
                recipes={categoryRecipes}
                status={categoryStatus}
                error={categoryError}
                onRetry={() => fetchByCategory(category)}
                onSelectRecipe={handleSelectRecipe}
                emptyMessage="Aucune recette dans cette catégorie."
            />
        </AppLayout>
    )
}

export default CategoryRecipesScreen
