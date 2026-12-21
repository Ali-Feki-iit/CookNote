import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useEffect, useMemo, useState } from "react"
import { FlatList, type ListRenderItem, Pressable, StyleSheet, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import RecipeCard from "@/components/molecules/RecipeCard"
import SearchBar from "@/components/molecules/SearchBar"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import RecipeList from "@/components/organisms/RecipeList"
import AppLayout from "@/components/templates/AppLayout"
import { useDebounce } from "@/hooks/useDebounce"
import type { DiscoverStackParamList, PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useFavoritesStore, useIsFavorite } from "@/store/useFavoritesStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"
import {
    CATEGORIES,
    CATEGORY_LABELS,
    DIFFICULTIES,
    DIFFICULTY_LABELS,
    type Category,
    type Difficulty,
} from "@/types/recipe.types"

type Props = NativeStackScreenProps<DiscoverStackParamList, "DiscoverHome">

type DifficultyFilter = "all" | Difficulty
type DurationFilter = null | 15 | 30 | 45

const CATEGORY_ICONS: Record<Category, string> = {
    entree: "🥗",
    plat: "🍝",
    dessert: "🍰",
    "petit-dej": "🥐",
    snack: "🥪",
}

const DURATION_OPTIONS: readonly DurationFilter[] = [null, 15, 30, 45]

function DiscoverScreen(props: Props) {
    const { navigation } = props
    const rootNavigation = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite)

    const {
        recipeOfTheDay,
        randomStatus,
        randomError,
        searchResults,
        searchStatus,
        searchError,
        fetchRandomRecipe,
        searchCatalog,
    } = useRecipesStore(
        useShallow((s) => ({
            recipeOfTheDay: s.recipeOfTheDay,
            randomStatus: s.randomStatus,
            randomError: s.randomError,
            searchResults: s.searchResults,
            searchStatus: s.searchStatus,
            searchError: s.searchError,
            fetchRandomRecipe: s.fetchRandomRecipe,
            searchCatalog: s.searchCatalog,
        })),
    )

    const [query, setQuery] = useState("")
    const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>("all")
    const [maxDuration, setMaxDuration] = useState<DurationFilter>(null)

    const debouncedQuery = useDebounce(query, 400)
    const isFilterActive =
        debouncedQuery.trim().length > 0 || difficultyFilter !== "all" || maxDuration !== null

    const isDailyFavorite = useIsFavorite(currentUserId, recipeOfTheDay?.id ?? "")

    useEffect(() => {
        fetchRandomRecipe()
    }, [fetchRandomRecipe])

    useEffect(() => {
        if (isFilterActive) {
            searchCatalog(debouncedQuery)
        }
    }, [debouncedQuery, isFilterActive, searchCatalog])

    const filteredRecipes = useMemo(() => {
        return searchResults.filter((recipe) => {
            if (difficultyFilter !== "all" && recipe.difficulty !== difficultyFilter) {
                return false
            }
            if (maxDuration !== null && recipe.durationMin > maxDuration) {
                return false
            }
            return true
        })
    }, [difficultyFilter, maxDuration, searchResults])

    const handleSelectRecipe = useCallback(
        (recipeId: string) => {
            navigation.navigate("RecipeDetail", { recipeId })
        },
        [navigation],
    )

    const renderCategoryItem = useCallback<ListRenderItem<Category>>(
        ({ item }) => (
            <Pressable
                onPress={() =>
                    navigation.navigate("CategoryRecipes", {
                        category: item,
                        title: CATEGORY_LABELS[item],
                    })
                }
                style={({ pressed }) => [
                    styles.categoryTile,
                    {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                        padding: spacing.md,
                        opacity: pressed ? 0.85 : 1,
                    },
                ]}
            >
                <AtomText style={styles.categoryEmoji}>{CATEGORY_ICONS[item]}</AtomText>
                <AtomText variant="label" align="center">
                    {CATEGORY_LABELS[item]}
                </AtomText>
            </Pressable>
        ),
        [colors.border, colors.surface, navigation, radius.md, spacing.md],
    )

    const categoryHeader = (
        <View style={{ gap: spacing.md, marginBottom: spacing.md }}>
            <View style={[styles.sectionHeader, { gap: spacing.sm }]}>
                <AtomText variant="subtitle">Recette du jour</AtomText>
                <AtomButton
                    label="Tirer une autre"
                    variant="ghost"
                    onPress={fetchRandomRecipe}
                    style={styles.smallButton}
                />
            </View>

            {randomStatus === "loading" ? (
                <StatusFeedback kind="loading" message="Tirage d'une recette..." />
            ) : randomStatus === "error" ? (
                <StatusFeedback
                    kind="error"
                    message={randomError ?? "Impossible de charger la recette du jour."}
                    onRetry={fetchRandomRecipe}
                />
            ) : recipeOfTheDay ? (
                <RecipeCard
                    recipe={recipeOfTheDay}
                    onPress={() => handleSelectRecipe(recipeOfTheDay.id)}
                    isFavorite={isDailyFavorite}
                    onToggleFavorite={
                        currentUserId
                            ? () => toggleFavorite(currentUserId, recipeOfTheDay.id)
                            : undefined
                    }
                />
            ) : null}

            <AtomText variant="subtitle">Catégories</AtomText>
        </View>
    )

    return (
        <AppLayout
            title="Découvrir"
            rightActionLabel="Profil"
            onRightAction={() => rootNavigation.navigate("Profile")}
            scrollable={false}
        >
            <View style={[styles.container, { gap: spacing.sm }]}>
                <SearchBar value={query} onChangeText={setQuery} />

                <View style={[styles.filtersBlock, { gap: spacing.xs }]}>
                    <View style={[styles.chipRow, { gap: spacing.xs }]}>
                        {(["all", ...DIFFICULTIES] as const).map((diff) => {
                            const active = difficultyFilter === diff
                            return (
                                <Pressable
                                    key={diff}
                                    onPress={() => setDifficultyFilter(diff)}
                                    style={[
                                        styles.chip,
                                        {
                                            backgroundColor: active
                                                ? colors.primary
                                                : colors.surfaceAlt,
                                            borderRadius: radius.full,
                                            paddingHorizontal: spacing.sm + 2,
                                            paddingVertical: spacing.xs,
                                        },
                                    ]}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color: active ? colors.primaryText : colors.text,
                                            fontWeight: "600",
                                        }}
                                    >
                                        {diff === "all" ? "Toutes" : DIFFICULTY_LABELS[diff]}
                                    </AtomText>
                                </Pressable>
                            )
                        })}
                    </View>

                    <View style={[styles.chipRow, { gap: spacing.xs }]}>
                        {DURATION_OPTIONS.map((dur) => {
                            const active = maxDuration === dur
                            return (
                                <Pressable
                                    key={dur === null ? "all-dur" : `dur-${dur}`}
                                    onPress={() => setMaxDuration(dur)}
                                    style={[
                                        styles.chip,
                                        {
                                            backgroundColor: active
                                                ? colors.primary
                                                : colors.surfaceAlt,
                                            borderRadius: radius.full,
                                            paddingHorizontal: spacing.sm + 2,
                                            paddingVertical: spacing.xs,
                                        },
                                    ]}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color: active ? colors.primaryText : colors.text,
                                            fontWeight: "600",
                                        }}
                                    >
                                        {dur === null ? "Toute durée" : `≤ ${dur} min`}
                                    </AtomText>
                                </Pressable>
                            )
                        })}
                    </View>
                </View>

                {isFilterActive ? (
                    <RecipeList
                        recipes={filteredRecipes}
                        status={searchStatus}
                        error={searchError}
                        onRetry={() => searchCatalog(debouncedQuery)}
                        onSelectRecipe={handleSelectRecipe}
                        emptyMessage="Aucune recette ne correspond à vos critères."
                    />
                ) : (
                    <FlatList
                        data={[...CATEGORIES]}
                        keyExtractor={(item) => item}
                        renderItem={renderCategoryItem}
                        numColumns={2}
                        columnWrapperStyle={{ gap: spacing.sm }}
                        contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.lg }}
                        ListHeaderComponent={categoryHeader}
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
    filtersBlock: {
        marginBottom: 4,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    chip: {
        alignSelf: "flex-start",
    },
    sectionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    smallButton: {
        minHeight: 34,
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
    categoryTile: {
        flex: 1,
        borderWidth: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        minHeight: 96,
    },
    categoryEmoji: {
        fontSize: 28,
        lineHeight: 34,
    },
})

export default DiscoverScreen
