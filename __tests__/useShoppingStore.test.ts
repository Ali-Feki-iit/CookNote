import { useShoppingStore } from "@/store/useShoppingStore"
import type { Recipe } from "@/types/recipe.types"

const sampleRecipe: Recipe = {
    id: "r-001",
    title: "Pâtes au thon",
    category: "plat",
    difficulty: "facile",
    durationMin: 20,
    servings: 2,
    image: "pates-thon.jpg",
    ingredients: [
        { name: "Pâtes penne", quantity: 200, unit: "g" },
        { name: "Thon en boîte", quantity: 160, unit: "g" },
    ],
    steps: ["Cuire les pâtes."],
}

describe("useShoppingStore", () => {
    beforeEach(() => {
        useShoppingStore.setState({ itemsByUser: {}, _hasHydrated: true })
    })

    it("adds scaled ingredients from a recipe", () => {
        useShoppingStore.getState().addFromRecipe("user-1", sampleRecipe, 4)

        const items = useShoppingStore.getState().itemsByUser["user-1"] ?? []
        expect(items).toHaveLength(2)
        expect(items[0]?.quantity).toBe(400)
        expect(items[1]?.quantity).toBe(320)
    })

    it("merges quantities for identical unchecked items from the same recipe", () => {
        const store = useShoppingStore.getState()
        store.addFromRecipe("user-1", sampleRecipe, 2)
        store.addFromRecipe("user-1", sampleRecipe, 2)

        const items = useShoppingStore.getState().itemsByUser["user-1"] ?? []
        expect(items).toHaveLength(2)
        expect(items[0]?.quantity).toBe(400)
        expect(items[1]?.quantity).toBe(320)
    })

    it("does not merge with already checked items", () => {
        const store = useShoppingStore.getState()
        store.addFromRecipe("user-1", sampleRecipe, 2)

        const firstItem = useShoppingStore.getState().itemsByUser["user-1"]?.[0]
        expect(firstItem).toBeDefined()
        if (firstItem) {
            store.toggleItem("user-1", firstItem.id)
        }

        store.addFromRecipe("user-1", sampleRecipe, 2)

        const items = useShoppingStore.getState().itemsByUser["user-1"] ?? []
        const pastaItems = items.filter((item) => item.name === "Pâtes penne")
        expect(pastaItems).toHaveLength(2)
    })

    it("isolates shopping lists between different users", () => {
        const store = useShoppingStore.getState()
        store.addFromRecipe("user-1", sampleRecipe, 2)
        store.addFromRecipe("user-2", sampleRecipe, 4)

        const u1 = useShoppingStore.getState().itemsByUser["user-1"] ?? []
        const u2 = useShoppingStore.getState().itemsByUser["user-2"] ?? []
        expect(u1[0]?.quantity).toBe(200)
        expect(u2[0]?.quantity).toBe(400)
    })

    it("toggles, removes checked items, and clears all items", () => {
        const store = useShoppingStore.getState()
        store.addFromRecipe("user-1", sampleRecipe, 2)

        const first = useShoppingStore.getState().itemsByUser["user-1"]?.[0]
        expect(first).toBeDefined()
        if (first) {
            store.toggleItem("user-1", first.id)
        }

        store.removeChecked("user-1")
        const remaining = useShoppingStore.getState().itemsByUser["user-1"] ?? []
        expect(remaining).toHaveLength(1)
        expect(remaining[0]?.name).toBe("Thon en boîte")

        store.clearAll("user-1")
        expect(useShoppingStore.getState().itemsByUser["user-1"]).toEqual([])
    })
})
