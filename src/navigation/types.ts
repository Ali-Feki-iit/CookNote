import type { NavigatorScreenParams } from "@react-navigation/native"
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
    DiscoverTab: NavigatorScreenParams<DiscoverStackParamList> | undefined
    MyRecipesTab: NavigatorScreenParams<MyRecipesStackParamList> | undefined
    ShoppingTab: undefined
    JournalTab: NavigatorScreenParams<JournalStackParamList> | undefined
}

export type PrivateRootStackParamList = {
    MainTabs: NavigatorScreenParams<AppTabsParamList> | undefined
    Profile: undefined
    QRScannerModal: { onScannedRecipeId?: string } | undefined
}
