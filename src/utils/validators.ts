import type { RecipeFormInput } from "@/types/recipe.types"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateName(name: string): string | null {
    const trimmed = name.trim()
    if (trimmed.length < 2) {
        return "Le nom doit contenir au moins 2 caractères."
    }
    return null
}

export function validateEmail(email: string): string | null {
    const trimmed = email.trim()
    if (!trimmed) {
        return "L'email est requis."
    }
    if (!EMAIL_REGEX.test(trimmed)) {
        return "Format d'email invalide."
    }
    return null
}

export function validatePassword(password: string): string | null {
    if (password.length < 8) {
        return "Le mot de passe doit contenir au moins 8 caractères."
    }
    return null
}

export function validatePasswordConfirm(password: string, confirm: string): string | null {
    if (!confirm) {
        return "Veuillez confirmer le mot de passe."
    }
    if (password !== confirm) {
        return "Les mots de passe ne correspondent pas."
    }
    return null
}

export function validateRecipeForm(input: RecipeFormInput): Record<string, string> {
    const errors: Record<string, string> = {}

    if (input.title.trim().length < 2) {
        errors.title = "Le titre doit contenir au moins 2 caractères."
    }

    if (!Number.isFinite(input.durationMin) || input.durationMin <= 0) {
        errors.durationMin = "La durée doit être supérieure à 0 minute."
    }

    if (!Number.isInteger(input.servings) || input.servings < 1 || input.servings > 8) {
        errors.servings = "Le nombre de personnes doit être un entier entre 1 et 8."
    }

    if (input.ingredients.length < 1) {
        errors.ingredients = "Ajoutez au moins un ingrédient."
    } else {
        const hasInvalidIngredient = input.ingredients.some(
            (ing) =>
                ing.name.trim().length === 0 ||
                !Number.isFinite(ing.quantity) ||
                ing.quantity <= 0,
        )
        if (hasInvalidIngredient) {
            errors.ingredients =
                "Chaque ingrédient doit avoir un nom et une quantité supérieure à 0."
        }
    }

    if (input.steps.length < 1) {
        errors.steps = "Ajoutez au moins une étape."
    } else if (input.steps.some((step) => step.trim().length === 0)) {
        errors.steps = "Aucune étape ne peut être vide."
    }

    return errors
}
