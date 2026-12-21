export const CATEGORIES = ["entree", "plat", "dessert", "petit-dej", "snack"] as const
export type Category = (typeof CATEGORIES)[number]

export const DIFFICULTIES = ["facile", "moyen", "difficile"] as const
export type Difficulty = (typeof DIFFICULTIES)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
    entree: "Entrées",
    plat: "Plats",
    dessert: "Desserts",
    "petit-dej": "Petit-déjeuner",
    snack: "Snacks",
}

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
    facile: "Facile",
    moyen: "Moyen",
    difficile: "Difficile",
}

export type Ingredient = {
    name: string
    quantity: number
    unit: string
}

export type Recipe = {
    id: string
    title: string
    category: Category
    difficulty: Difficulty
    durationMin: number
    servings: number
    image: string
    ingredients: Ingredient[]
    steps: string[]
    isCustom?: boolean
    createdByUserId?: string
}

export type RecipeFormInput = Omit<Recipe, "id" | "isCustom" | "createdByUserId">
