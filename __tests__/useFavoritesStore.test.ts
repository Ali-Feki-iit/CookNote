import { useFavoritesStore } from "@/store/useFavoritesStore"

describe("useFavoritesStore", () => {
    beforeEach(() => {
        useFavoritesStore.setState({ favoritesByUser: {}, _hasHydrated: true })
    })

    it("removes a recipe id from favorites when present", () => {
        const store = useFavoritesStore.getState()
        store.toggleFavorite("user-1", "custom-1")
        store.toggleFavorite("user-1", "r-001")

        store.removeFavorite("user-1", "custom-1")

        expect(useFavoritesStore.getState().favoritesByUser["user-1"]).toEqual(["r-001"])
    })

    it("leaves favorites unchanged when recipe id is not a favorite", () => {
        const store = useFavoritesStore.getState()
        store.toggleFavorite("user-1", "r-001")

        const before = useFavoritesStore.getState().favoritesByUser
        store.removeFavorite("user-1", "custom-999")
        store.removeFavorite("user-2", "r-001")

        expect(useFavoritesStore.getState().favoritesByUser).toBe(before)
    })
})
