import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { zustandMmkvStorage } from "@/store/storage"

type FavoritesState = {
    favoritesByUser: Record<string, string[]>
    _hasHydrated: boolean
    toggleFavorite: (userId: string, recipeId: string) => void
    removeFavorite: (userId: string, recipeId: string) => void
    clearUserData: (userId: string) => void
    setHasHydrated: (value: boolean) => void
}

const EMPTY_IDS: string[] = []

export const useFavoritesStore = create<FavoritesState>()(
    persist(
        (set) => ({
            favoritesByUser: {},
            _hasHydrated: false,

            setHasHydrated: (value) => {
                set({ _hasHydrated: value })
            },

            clearUserData: (userId) => {
                set((state) => {
                    const next = { ...state.favoritesByUser }
                    delete next[userId]
                    return { favoritesByUser: next }
                })
            },

            toggleFavorite: (userId, recipeId) => {
                set((state) => {
                    const current = state.favoritesByUser[userId] ?? []
                    const exists = current.includes(recipeId)
                    const next = exists
                        ? current.filter((id) => id !== recipeId)
                        : [...current, recipeId]

                    return {
                        favoritesByUser: {
                            ...state.favoritesByUser,
                            [userId]: next,
                        },
                    }
                })
            },

            removeFavorite: (userId, recipeId) => {
                set((state) => {
                    const current = state.favoritesByUser[userId]
                    if (!current || !current.includes(recipeId)) {
                        return state
                    }
                    return {
                        favoritesByUser: {
                            ...state.favoritesByUser,
                            [userId]: current.filter((id) => id !== recipeId),
                        },
                    }
                })
            },
        }),
        {
            name: "cooknote-favorites-store",
            storage: createJSONStorage(() => zustandMmkvStorage),
            partialize: (state) => ({
                favoritesByUser: state.favoritesByUser,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true)
            },
        },
    ),
)

export function useUserFavoriteIds(userId: string | null): string[] {
    return useFavoritesStore((state) => {
        if (!userId) {
            return EMPTY_IDS
        }
        return state.favoritesByUser[userId] ?? EMPTY_IDS
    })
}

export function useIsFavorite(userId: string | null, recipeId: string): boolean {
    return useFavoritesStore((state) => {
        if (!userId) {
            return false
        }
        const ids = state.favoritesByUser[userId]
        return ids ? ids.includes(recipeId) : false
    })
}
