import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { recipeRepository, setSimulateErrors } from "@/repositories/recipeRepository"
import { zustandMmkvStorage } from "@/store/storage"
import type { Category, Recipe, RecipeFormInput } from "@/types/recipe.types"

export type AsyncStatus = "idle" | "loading" | "success" | "error"

type RecipesState = {
    catalog: Recipe[]
    catalogStatus: AsyncStatus
    catalogError: string | null
    recipeOfTheDay: Recipe | null
    randomStatus: AsyncStatus
    randomError: string | null
    categoryRecipes: Recipe[]
    categoryStatus: AsyncStatus
    categoryError: string | null
    searchResults: Recipe[]
    searchStatus: AsyncStatus
    searchError: string | null
    customByUser: Record<string, Recipe[]>
    simulateErrors: boolean
    _hasHydrated: boolean
    fetchCatalog: () => Promise<void>
    fetchRandomRecipe: () => Promise<void>
    fetchByCategory: (cat: Category) => Promise<void>
    searchCatalog: (text: string) => Promise<void>
    fetchRecipeById: (id: string, userId: string | null) => Promise<Recipe>
    addCustomRecipe: (userId: string, input: RecipeFormInput) => Recipe
    updateCustomRecipe: (userId: string, recipeId: string, input: RecipeFormInput) => void
    deleteCustomRecipe: (userId: string, recipeId: string) => void
    toggleSimulateErrors: () => void
    clearUserRecipes: (userId: string) => void
    setHasHydrated: (value: boolean) => void
}

function getErrorMessage(err: unknown, fallback: string): string {
    return err instanceof Error ? err.message : fallback
}

function generateCustomId(): string {
    return `custom-${Date.now()}-${Math.floor(Math.random() * 10000)}`
}

export const useRecipesStore = create<RecipesState>()(
    persist(
        (set, get) => ({
            catalog: [],
            catalogStatus: "idle",
            catalogError: null,
            recipeOfTheDay: null,
            randomStatus: "idle",
            randomError: null,
            categoryRecipes: [],
            categoryStatus: "idle",
            categoryError: null,
            searchResults: [],
            searchStatus: "idle",
            searchError: null,
            customByUser: {},
            simulateErrors: false,
            _hasHydrated: false,

            toggleSimulateErrors: () => {
                set((state) => {
                    const next = !state.simulateErrors
                    setSimulateErrors(next)
                    return { simulateErrors: next }
                })
            },

            clearUserRecipes: (userId) => {
                set((state) => {
                    const next = { ...state.customByUser }
                    delete next[userId]
                    return { customByUser: next }
                })
            },

            setHasHydrated: (value) => {
                set({ _hasHydrated: value })
            },

            fetchCatalog: async () => {
                set({ catalogStatus: "loading", catalogError: null })
                try {
                    const recipes = await recipeRepository.getAll()
                    set({ catalog: recipes, catalogStatus: "success", catalogError: null })
                } catch (err) {
                    set({
                        catalogStatus: "error",
                        catalogError: getErrorMessage(err, "Impossible de charger les recettes."),
                    })
                }
            },

            fetchRandomRecipe: async () => {
                set({ randomStatus: "loading", randomError: null })
                try {
                    const recipe = await recipeRepository.getRandom()
                    set({ recipeOfTheDay: recipe, randomStatus: "success", randomError: null })
                } catch (err) {
                    set({
                        randomStatus: "error",
                        randomError: getErrorMessage(
                            err,
                            "Impossible de tirer une recette aléatoire.",
                        ),
                    })
                }
            },

            fetchByCategory: async (cat) => {
                set({ categoryRecipes: [], categoryStatus: "loading", categoryError: null })
                try {
                    const recipes = await recipeRepository.getByCategory(cat)
                    set({
                        categoryRecipes: recipes,
                        categoryStatus: "success",
                        categoryError: null,
                    })
                } catch (err) {
                    set({
                        categoryStatus: "error",
                        categoryError: getErrorMessage(
                            err,
                            "Impossible de charger cette catégorie.",
                        ),
                    })
                }
            },

            searchCatalog: async (text) => {
                set({ searchResults: [], searchStatus: "loading", searchError: null })
                try {
                    const recipes = await recipeRepository.search(text)
                    set({
                        searchResults: recipes,
                        searchStatus: "success",
                        searchError: null,
                    })
                } catch (err) {
                    set({
                        searchStatus: "error",
                        searchError: getErrorMessage(err, "Erreur lors de la recherche."),
                    })
                }
            },

            fetchRecipeById: async (id, userId) => {
                if (userId) {
                    const userRecipes = get().customByUser[userId] ?? []
                    const customMatch = userRecipes.find((r) => r.id === id)
                    if (customMatch) {
                        return customMatch
                    }
                }
                return recipeRepository.getById(id)
            },

            addCustomRecipe: (userId, input) => {
                const created: Recipe = {
                    ...input,
                    id: generateCustomId(),
                    isCustom: true,
                    createdByUserId: userId,
                }
                set((state) => {
                    const existing = state.customByUser[userId] ?? []
                    return {
                        customByUser: {
                            ...state.customByUser,
                            [userId]: [created, ...existing],
                        },
                    }
                })
                return created
            },

            updateCustomRecipe: (userId, recipeId, input) => {
                set((state) => {
                    const existing = state.customByUser[userId] ?? []
                    return {
                        customByUser: {
                            ...state.customByUser,
                            [userId]: existing.map((recipe) =>
                                recipe.id === recipeId
                                    ? {
                                          ...input,
                                          id: recipeId,
                                          isCustom: true,
                                          createdByUserId: userId,
                                      }
                                    : recipe,
                            ),
                        },
                    }
                })
            },

            deleteCustomRecipe: (userId, recipeId) => {
                set((state) => {
                    const existing = state.customByUser[userId] ?? []
                    return {
                        customByUser: {
                            ...state.customByUser,
                            [userId]: existing.filter((recipe) => recipe.id !== recipeId),
                        },
                    }
                })
            },
        }),
        {
            name: "cooknote-recipes-store",
            storage: createJSONStorage(() => zustandMmkvStorage),
            partialize: (state) => ({
                customByUser: state.customByUser,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true)
            },
        },
    ),
)
