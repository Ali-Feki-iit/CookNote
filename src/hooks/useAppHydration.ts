import { useAuthStore } from "@/store/useAuthStore"
import { useFavoritesStore } from "@/store/useFavoritesStore"
import { useJournalStore } from "@/store/useJournalStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useShoppingStore } from "@/store/useShoppingStore"

export function useAppHydration(): boolean {
    const authHydrated = useAuthStore((s) => s._hasHydrated)
    const recipesHydrated = useRecipesStore((s) => s._hasHydrated)
    const favoritesHydrated = useFavoritesStore((s) => s._hasHydrated)
    const shoppingHydrated = useShoppingStore((s) => s._hasHydrated)
    const journalHydrated = useJournalStore((s) => s._hasHydrated)

    return (
        authHydrated &&
        recipesHydrated &&
        favoritesHydrated &&
        shoppingHydrated &&
        journalHydrated
    )
}
