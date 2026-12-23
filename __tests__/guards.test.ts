import { isCategory, isDifficulty, isIngredient, isRecipe } from "@/utils/guards"

describe("type guards", () => {
    const validRecipe = {
        id: "r-001",
        title: "Pâtes au thon",
        category: "plat",
        difficulty: "facile",
        durationMin: 20,
        servings: 2,
        image: "pates-thon.jpg",
        ingredients: [{ name: "Pâtes", quantity: 200, unit: "g" }],
        steps: ["Cuire les pâtes."],
    }

    it("validates categories and difficulties", () => {
        expect(isCategory("plat")).toBe(true)
        expect(isCategory("petit-dej")).toBe(true)
        expect(isCategory("inconnue")).toBe(false)
        expect(isCategory(42)).toBe(false)

        expect(isDifficulty("facile")).toBe(true)
        expect(isDifficulty("impossible")).toBe(false)
    })

    it("validates ingredients", () => {
        expect(isIngredient({ name: "Sel", quantity: 1, unit: "pincée" })).toBe(true)
        expect(isIngredient({ name: "", quantity: 1, unit: "g" })).toBe(false)
        expect(isIngredient({ name: "Sel", quantity: 0, unit: "g" })).toBe(false)
        expect(isIngredient(null)).toBe(false)
    })

    it("validates a complete recipe", () => {
        expect(isRecipe(validRecipe)).toBe(true)
    })

    it("rejects invalid recipes, missing fields, and primitives", () => {
        expect(isRecipe(null)).toBe(false)
        expect(isRecipe("recipe")).toBe(false)
        expect(isRecipe({ ...validRecipe, category: "unknown" })).toBe(false)
        expect(isRecipe({ ...validRecipe, title: "" })).toBe(false)
        expect(isRecipe({ ...validRecipe, ingredients: [{ name: "Pâtes", quantity: -5, unit: "g" }] })).toBe(false)
        expect(isRecipe({ ...validRecipe, steps: [""] })).toBe(false)
    })
})
