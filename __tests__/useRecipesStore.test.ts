import { recipeRepository } from "@/repositories/recipeRepository"
import { useRecipesStore } from "@/store/useRecipesStore"
import type { Recipe } from "@/types/recipe.types"

const sampleDessert: Recipe = {
    id: "r-009",
    title: "Gâteau au yaourt classique",
    category: "dessert",
    difficulty: "facile",
    durationMin: 40,
    servings: 6,
    image: "gateau-yaourt.jpg",
    ingredients: [{ name: "Yaourt nature", quantity: 125, unit: "g" }],
    steps: ["Mélanger et cuire."],
}

describe("useRecipesStore", () => {
    afterEach(() => {
        jest.restoreAllMocks()
    })

    it("clears previous categoryRecipes when fetchByCategory fails", async () => {
        useRecipesStore.setState({
            categoryRecipes: [sampleDessert],
            categoryStatus: "success",
            categoryError: null,
        })

        jest.spyOn(recipeRepository, "getByCategory").mockRejectedValueOnce(
            new Error("Erreur simulée"),
        )

        await useRecipesStore.getState().fetchByCategory("plat")

        const state = useRecipesStore.getState()
        expect(state.categoryRecipes).toEqual([])
        expect(state.categoryStatus).toBe("error")
        expect(state.categoryError).toBe("Erreur simulée")
    })
})
