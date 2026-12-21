import type { Category } from "@/types/recipe.types"

export type AuthStackParamList = {
    Login: undefined
    Register: undefined
}

export type DiscoverStackParamList = {
    DiscoverHome: undefined
    CategoryRecipes: { category: Category; title: string }
    RecipeDetail: { recipeId: string }
}

export type MyRecipesStackParamList = {
    MyRecipesHome: undefined
    RecipeForm: { recipeId?: string }
    RecipeDetail: { recipeId: string }
}

export type JournalStackParamList = {
    JournalHome: undefined
    NewJournalEntry: { preselectedRecipeId?: string }
    JournalDetail: { entryId: string }
}

export type AppTabsParamList = {
    DiscoverTab: undefined
    MyRecipesTab: undefined
    ShoppingTab: undefined
    JournalTab: undefined
}

export type PrivateRootStackParamList = {
    MainTabs: undefined
    Profile: undefined
    QRScannerModal: { onScannedRecipeId?: string } | undefined
}
