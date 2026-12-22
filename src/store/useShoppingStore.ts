import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { useShallow } from "zustand/react/shallow"
import { zustandMmkvStorage } from "@/store/storage"
import type { Recipe } from "@/types/recipe.types"
import type { ShoppingItem } from "@/types/shopping.types"
import { scaleQuantity } from "@/utils/scaleQuantity"

type ShoppingState = {
    itemsByUser: Record<string, ShoppingItem[]>
    _hasHydrated: boolean
    addFromRecipe: (userId: string, recipe: Recipe, servings: number) => void
    toggleItem: (userId: string, itemId: string) => void
    removeChecked: (userId: string) => void
    clearAll: (userId: string) => void
    clearUserData: (userId: string) => void
    setHasHydrated: (value: boolean) => void
}

function generateItemId(): string {
    return `shop-${Date.now()}-${Math.floor(Math.random() * 100000)}`
}

export const useShoppingStore = create<ShoppingState>()(
    persist(
        (set) => ({
            itemsByUser: {},
            _hasHydrated: false,

            setHasHydrated: (value) => {
                set({ _hasHydrated: value })
            },

            addFromRecipe: (userId, recipe, servings) => {
                set((state) => {
                    const existing = [...(state.itemsByUser[userId] ?? [])]

                    for (const ing of recipe.ingredients) {
                        const scaledQty = scaleQuantity(ing.quantity, recipe.servings, servings)
                        const normalizedName = ing.name.trim().toLowerCase()
                        const normalizedUnit = ing.unit.trim().toLowerCase()

                        const matchIndex = existing.findIndex(
                            (item) =>
                                !item.checked &&
                                item.recipeId === recipe.id &&
                                item.name.trim().toLowerCase() === normalizedName &&
                                item.unit.trim().toLowerCase() === normalizedUnit,
                        )

                        const matchedItem = matchIndex >= 0 ? existing[matchIndex] : undefined
                        if (matchedItem) {
                            existing[matchIndex] = {
                                ...matchedItem,
                                quantity: Math.round((matchedItem.quantity + scaledQty) * 10) / 10,
                            }
                        } else {
                            existing.push({
                                id: generateItemId(),
                                recipeId: recipe.id,
                                recipeTitle: recipe.title,
                                name: ing.name,
                                quantity: scaledQty,
                                unit: ing.unit,
                                checked: false,
                            })
                        }
                    }

                    return {
                        itemsByUser: {
                            ...state.itemsByUser,
                            [userId]: existing,
                        },
                    }
                })
            },

            toggleItem: (userId, itemId) => {
                set((state) => {
                    const current = state.itemsByUser[userId] ?? []
                    return {
                        itemsByUser: {
                            ...state.itemsByUser,
                            [userId]: current.map((item) =>
                                item.id === itemId ? { ...item, checked: !item.checked } : item,
                            ),
                        },
                    }
                })
            },

            removeChecked: (userId) => {
                set((state) => {
                    const current = state.itemsByUser[userId] ?? []
                    return {
                        itemsByUser: {
                            ...state.itemsByUser,
                            [userId]: current.filter((item) => !item.checked),
                        },
                    }
                })
            },

            clearAll: (userId) => {
                set((state) => ({
                    itemsByUser: {
                        ...state.itemsByUser,
                        [userId]: [],
                    },
                }))
            },

            clearUserData: (userId) => {
                set((state) => {
                    const next = { ...state.itemsByUser }
                    delete next[userId]
                    return { itemsByUser: next }
                })
            },
        }),
        {
            name: "cooknote-shopping-store",
            storage: createJSONStorage(() => zustandMmkvStorage),
            partialize: (state) => ({
                itemsByUser: state.itemsByUser,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true)
            },
        },
    ),
)

export function useShoppingProgress(userId: string | null): { checked: number; total: number } {
    return useShoppingStore(
        useShallow((state) => {
            if (!userId) {
                return { checked: 0, total: 0 }
            }
            const items = state.itemsByUser[userId] ?? []
            const checked = items.filter((item) => item.checked).length
            return { checked, total: items.length }
        }),
    )
}
