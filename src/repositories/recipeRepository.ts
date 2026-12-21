import rawRecipes from "@assets/data/recipes.json"
import type { Category, Recipe } from "@/types/recipe.types"
import { isRecipe } from "@/utils/guards"

export class RecipeNotFoundError extends Error {
    readonly recipeId: string

    constructor(recipeId: string) {
        super(`Recette introuvable : ${recipeId}`)
        this.name = "RecipeNotFoundError"
        this.recipeId = recipeId
    }
}

const catalog: Recipe[] = Array.isArray(rawRecipes) ? rawRecipes.filter(isRecipe) : []

let simulateErrors = false
let requestCounter = 0

export function setSimulateErrors(enabled: boolean): void {
    simulateErrors = enabled
}

export function getSimulateErrors(): boolean {
    return simulateErrors
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, ms)
    })
}

async function simulateNetwork(): Promise<void> {
    const delayMs = 300 + Math.floor(Math.random() * 501)
    await sleep(delayMs)

    if (simulateErrors) {
        requestCounter += 1
        if (requestCounter % 3 === 0) {
            throw new Error("Erreur simulée lors du chargement des recettes.")
        }
    }
}

export const recipeRepository = {
    async getAll(): Promise<Recipe[]> {
        await simulateNetwork()
        return [...catalog]
    },

    async getById(id: string): Promise<Recipe> {
        await simulateNetwork()
        const found = catalog.find((recipe) => recipe.id === id)
        if (!found) {
            throw new RecipeNotFoundError(id)
        }
        return found
    },

    async getByCategory(cat: Category): Promise<Recipe[]> {
        await simulateNetwork()
        return catalog.filter((recipe) => recipe.category === cat)
    },

    async search(text: string): Promise<Recipe[]> {
        await simulateNetwork()
        const query = text.trim().toLowerCase()
        if (!query) {
            return [...catalog]
        }
        return catalog.filter(
            (recipe) =>
                recipe.title.toLowerCase().includes(query) ||
                recipe.ingredients.some((ing) => ing.name.toLowerCase().includes(query)),
        )
    },

    async getRandom(): Promise<Recipe> {
        await simulateNetwork()
        const index = Math.floor(Math.random() * catalog.length)
        const picked = catalog[index]
        if (!picked) {
            throw new RecipeNotFoundError("random")
        }
        return picked
    },
}
