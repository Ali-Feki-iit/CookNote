import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import React from "react"
import { Text } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type {
    AppTabsParamList,
    DiscoverStackParamList,
    JournalStackParamList,
    MyRecipesStackParamList,
} from "@/navigation/types"
import CategoryRecipesScreen from "@/screens/discover/CategoryRecipesScreen"
import DiscoverScreen from "@/screens/discover/DiscoverScreen"
import RecipeDetailScreen from "@/screens/discover/RecipeDetailScreen"
import JournalDetailScreen from "@/screens/journal/JournalDetailScreen"
import JournalListScreen from "@/screens/journal/JournalListScreen"
import NewJournalEntryScreen from "@/screens/journal/NewJournalEntryScreen"
import MyRecipesScreen from "@/screens/myRecipes/MyRecipesScreen"
import RecipeFormScreen from "@/screens/myRecipes/RecipeFormScreen"
import ShoppingScreen from "@/screens/shopping/ShoppingScreen"
import { useTheme } from "@/theme/ThemeContext"

const Tab = createBottomTabNavigator<AppTabsParamList>()
const DiscoverStackNav = createNativeStackNavigator<DiscoverStackParamList>()
const MyRecipesStackNav = createNativeStackNavigator<MyRecipesStackParamList>()
const JournalStackNav = createNativeStackNavigator<JournalStackParamList>()

function DiscoverStack() {
    return (
        <DiscoverStackNav.Navigator screenOptions={{ headerShown: false }}>
            <DiscoverStackNav.Screen name="DiscoverHome" component={DiscoverScreen} />
            <DiscoverStackNav.Screen name="CategoryRecipes" component={CategoryRecipesScreen} />
            <DiscoverStackNav.Screen name="RecipeDetail" component={RecipeDetailScreen} />
        </DiscoverStackNav.Navigator>
    )
}

function MyRecipesStack() {
    return (
        <MyRecipesStackNav.Navigator screenOptions={{ headerShown: false }}>
            <MyRecipesStackNav.Screen name="MyRecipesHome" component={MyRecipesScreen} />
            <MyRecipesStackNav.Screen name="RecipeForm" component={RecipeFormScreen} />
            <MyRecipesStackNav.Screen name="RecipeDetail" component={RecipeDetailScreen} />
        </MyRecipesStackNav.Navigator>
    )
}

function JournalStack() {
    return (
        <JournalStackNav.Navigator screenOptions={{ headerShown: false }}>
            <JournalStackNav.Screen name="JournalHome" component={JournalListScreen} />
            <JournalStackNav.Screen name="NewJournalEntry" component={NewJournalEntryScreen} />
            <JournalStackNav.Screen name="JournalDetail" component={JournalDetailScreen} />
        </JournalStackNav.Navigator>
    )
}

const TAB_ICONS: Record<keyof AppTabsParamList, string> = {
    DiscoverTab: "🔍",
    MyRecipesTab: "📖",
    ShoppingTab: "🛒",
    JournalTab: "📷",
}

function renderTabIcon(
    routeName: keyof AppTabsParamList,
    focused: boolean,
    size: number,
): React.ReactElement {
    return (
        <Text style={{ fontSize: Math.round(size * 0.85), opacity: focused ? 1 : 0.7 }}>
            {TAB_ICONS[routeName]}
        </Text>
    )
}

function AppTabs() {
    const { colors } = useTheme()
    const insets = useSafeAreaInsets()

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: "600",
                    marginBottom: 2,
                },
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    height: 64 + insets.bottom,
                    paddingTop: 6,
                    paddingBottom: 8 + insets.bottom,
                },
                tabBarIcon: ({ focused, size }) => renderTabIcon(route.name, focused, size),
            })}
        >
            <Tab.Screen name="DiscoverTab" component={DiscoverStack} options={{ title: "Découvrir" }} />
            <Tab.Screen
                name="MyRecipesTab"
                component={MyRecipesStack}
                options={{ title: "Mes recettes" }}
            />
            <Tab.Screen
                name="ShoppingTab"
                component={ShoppingScreen}
                options={{ title: "Courses" }}
            />
            <Tab.Screen name="JournalTab" component={JournalStack} options={{ title: "Carnet" }} />
        </Tab.Navigator>
    )
}

export default AppTabs
