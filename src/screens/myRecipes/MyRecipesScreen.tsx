import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { Alert, FlatList, type ListRenderItem, Pressable, StyleSheet, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import RecipeCard from "@/components/molecules/RecipeCard"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import RecipeList from "@/components/organisms/RecipeList"
import AppLayout from "@/components/templates/AppLayout"
import type { MyRecipesStackParamList, PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useFavoritesStore, useUserFavoriteIds } from "@/store/useFavoritesStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"
import type { Recipe } from "@/types/recipe.types"

type Props = NativeStackScreenProps<MyRecipesStackParamList, "MyRecipesHome">
type Segment = "favorites" | "custom"

const EMPTY_RECIPES: Recipe[] = []

function MyRecipesScreen(props: Props) {
    const { navigation } = props
    const rootNavigation = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const favoriteIds = useUserFavoriteIds(currentUserId)
    const removeFavorite = useFavoritesStore((s) => s.removeFavorite)

    const {
        catalog,
        catalogStatus,
        catalogError,
        customByUser,
        fetchCatalog,
        deleteCustomRecipe,
    } = useRecipesStore(
        useShallow((s) => ({
            catalog: s.catalog,
            catalogStatus: s.catalogStatus,
            catalogError: s.catalogError,
            customByUser: s.customByUser,
            fetchCatalog: s.fetchCatalog,
            deleteCustomRecipe: s.deleteCustomRecipe,
        })),
    )

    const [segment, setSegment] = useState<Segment>("favorites")

    useEffect(() => {
        if (catalog.length === 0) {
            fetchCatalog()
        }
    }, [catalog.length, fetchCatalog])

    const customRecipes = useMemo(
        () => (currentUserId ? (customByUser[currentUserId] ?? EMPTY_RECIPES) : EMPTY_RECIPES),
        [currentUserId, customByUser],
    )

    const favoriteRecipes = useMemo(() => {
        const allAvailable = [...customRecipes, ...catalog]
        return allAvailable.filter((recipe) => favoriteIds.includes(recipe.id))
    }, [catalog, customRecipes, favoriteIds])

    const handleSelectRecipe = useCallback(
        (recipeId: string) => {
            navigation.navigate("RecipeDetail", { recipeId })
        },
        [navigation],
    )

    const handleDeleteCustom = useCallback(
        (recipe: Recipe) => {
            if (!currentUserId) {
                return
            }
            Alert.alert(
                "Supprimer la recette",
                `Voulez-vous supprimer « ${recipe.title} » ?`,
                [
                    { text: "Annuler", style: "cancel" },
                    {
                        text: "Supprimer",
                        style: "destructive",
                        onPress: () => {
                            deleteCustomRecipe(currentUserId, recipe.id)
                            removeFavorite(currentUserId, recipe.id)
                        },
                    },
                ],
            )
        },
        [currentUserId, deleteCustomRecipe, removeFavorite],
    )

    const renderCustomItem = useCallback<ListRenderItem<Recipe>>(
        ({ item }) => (
            <View style={{ gap: spacing.xs }}>
                <RecipeCard recipe={item} onPress={() => handleSelectRecipe(item.id)} />
                <View style={[styles.itemActions, { gap: spacing.sm }]}>
                    <AtomButton
                        label="Modifier"
                        variant="secondary"
                        onPress={() => navigation.navigate("RecipeForm", { recipeId: item.id })}
                        style={styles.smallBtn}
                    />
                    <AtomButton
                        label="Supprimer"
                        variant="danger"
                        onPress={() => handleDeleteCustom(item)}
                        style={styles.smallBtn}
                    />
                </View>
            </View>
        ),
        [handleDeleteCustom, handleSelectRecipe, navigation, spacing.sm, spacing.xs],
    )

    return (
        <AppLayout
            title="Mes recettes"
            rightActionLabel="Profil"
            onRightAction={() => rootNavigation.navigate("Profile")}
            scrollable={false}
        >
            <View style={[styles.container, { gap: spacing.md }]}>
                <View
                    style={[
                        styles.segmentsRow,
                        {
                            backgroundColor: colors.surfaceAlt,
                            borderRadius: radius.md,
                            padding: 4,
                            gap: 4,
                        },
                    ]}
                >
                    <Pressable
                        onPress={() => setSegment("favorites")}
                        style={[
                            styles.segmentBtn,
                            {
                                backgroundColor:
                                    segment === "favorites" ? colors.primary : "transparent",
                                borderRadius: radius.sm,
                            },
                        ]}
                    >
                        <AtomText
                            variant="label"
                            style={{
                                color: segment === "favorites" ? colors.primaryText : colors.text,
                            }}
                        >
                            Favoris ({favoriteRecipes.length})
                        </AtomText>
                    </Pressable>

                    <Pressable
                        onPress={() => setSegment("custom")}
                        style={[
                            styles.segmentBtn,
                            {
                                backgroundColor:
                                    segment === "custom" ? colors.primary : "transparent",
                                borderRadius: radius.sm,
                            },
                        ]}
                    >
                        <AtomText
                            variant="label"
                            style={{
                                color: segment === "custom" ? colors.primaryText : colors.text,
                            }}
                        >
                            Créées par moi ({customRecipes.length})
                        </AtomText>
                    </Pressable>
                </View>

                {segment === "favorites" ? (
                    <RecipeList
                        recipes={favoriteRecipes}
                        status={catalogStatus}
                        error={catalogError}
                        onRetry={fetchCatalog}
                        onSelectRecipe={handleSelectRecipe}
                        emptyMessage="Aucune recette en favori pour le moment."
                    />
                ) : (
                    <View style={[styles.container, { gap: spacing.md }]}>
                        <AtomButton
                            label="+ Nouvelle recette"
                            onPress={() => navigation.navigate("RecipeForm", {})}
                        />
                        {customRecipes.length === 0 ? (
                            <StatusFeedback
                                kind="empty"
                                message="Tu n'as pas encore créé de recette personnelle."
                            />
                        ) : (
                            <FlatList
                                data={customRecipes}
                                keyExtractor={(item) => item.id}
                                renderItem={renderCustomItem}
                                contentContainerStyle={{
                                    gap: spacing.md,
                                    paddingBottom: spacing.lg,
                                }}
                                showsVerticalScrollIndicator={false}
                            />
                        )}
                    </View>
                )}
            </View>
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    segmentsRow: {
        flexDirection: "row",
    },
    segmentBtn: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 10,
    },
    itemActions: {
        flexDirection: "row",
    },
    smallBtn: {
        flex: 1,
        minHeight: 38,
        paddingVertical: 6,
    },
})

export default MyRecipesScreen
