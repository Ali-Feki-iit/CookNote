import type { RecipeFormInput } from "@/types/recipe.types"
import {
    validateEmail,
    validateName,
    validatePassword,
    validatePasswordConfirm,
    validateRecipeForm,
} from "@/utils/validators"

describe("auth validators", () => {
    it("validates user name", () => {
        expect(validateName("A")).not.toBeNull()
        expect(validateName("  ")).not.toBeNull()
        expect(validateName("Ali")).toBeNull()
    })

    it("validates email format", () => {
        expect(validateEmail("")).not.toBeNull()
        expect(validateEmail("invalid-email")).not.toBeNull()
        expect(validateEmail("ali@cooknote.app")).toBeNull()
    })

    it("validates password length and confirmation", () => {
        expect(validatePassword("1234567")).not.toBeNull()
        expect(validatePassword("12345678")).toBeNull()
        expect(validatePasswordConfirm("12345678", "")).not.toBeNull()
        expect(validatePasswordConfirm("12345678", "87654321")).not.toBeNull()
        expect(validatePasswordConfirm("12345678", "12345678")).toBeNull()
    })
})

describe("validateRecipeForm", () => {
    const validInput: RecipeFormInput = {
        title: "Pâtes au pesto",
        category: "plat",
        difficulty: "facile",
        durationMin: 15,
        servings: 2,
        image: "",
        ingredients: [{ name: "Pâtes", quantity: 200, unit: "g" }],
        steps: ["Cuire les pâtes dans l'eau bouillante."],
    }

    it("returns no errors for a valid recipe form", () => {
        expect(validateRecipeForm(validInput)).toEqual({})
    })

    it("rejects short or missing title", () => {
        const errors = validateRecipeForm({ ...validInput, title: "A" })
        expect(errors.title).toBeDefined()
    })

    it("rejects invalid duration and servings", () => {
        const errors = validateRecipeForm({
            ...validInput,
            durationMin: 0,
            servings: 12,
        })
        expect(errors.durationMin).toBeDefined()
        expect(errors.servings).toBeDefined()
    })

    it("rejects empty or invalid ingredients and steps", () => {
        const emptyErrors = validateRecipeForm({
            ...validInput,
            ingredients: [],
            steps: [],
        })
        expect(emptyErrors.ingredients).toBeDefined()
        expect(emptyErrors.steps).toBeDefined()

        const badContentErrors = validateRecipeForm({
            ...validInput,
            ingredients: [{ name: " ", quantity: 0, unit: "g" }],
            steps: ["   "],
        })
        expect(badContentErrors.ingredients).toBeDefined()
        expect(badContentErrors.steps).toBeDefined()
    })

    it("requires servings to be an integer between 1 and 8", () => {
        expect(validateRecipeForm({ ...validInput, servings: 1 }).servings).toBeUndefined()
        expect(validateRecipeForm({ ...validInput, servings: 8 }).servings).toBeUndefined()
        expect(validateRecipeForm({ ...validInput, servings: 2.5 }).servings).toBeDefined()
        expect(validateRecipeForm({ ...validInput, servings: 0 }).servings).toBeDefined()
        expect(validateRecipeForm({ ...validInput, servings: 9 }).servings).toBeDefined()
    })
})
