import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { useNavigation } from "@react-navigation/native"
import {
    createNativeStackNavigator,
    type NativeStackNavigationProp,
} from "@react-navigation/native-stack"
import React from "react"
import type {
    AppTabsParamList,
    DiscoverStackParamList,
    JournalStackParamList,
    MyRecipesStackParamList,
    PrivateRootStackParamList,
} from "@/navigation/types"
import PlaceholderScreen from "@/screens/PlaceholderScreen"
import { useTheme } from "@/theme/ThemeContext"

const Tab = createBottomTabNavigator<AppTabsParamList>()
const DiscoverStackNav = createNativeStackNavigator<DiscoverStackParamList>()
const MyRecipesStackNav = createNativeStackNavigator<MyRecipesStackParamList>()
const JournalStackNav = createNativeStackNavigator<JournalStackParamList>()

function useOpenProfile() {
    const rootNav = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    return () => rootNav.navigate("Profile")
}

function DiscoverStack() {
    const openProfile = useOpenProfile()
    return (
        <DiscoverStackNav.Navigator screenOptions={{ headerShown: false }}>
            <DiscoverStackNav.Screen name="DiscoverHome">
                {() => (
                    <PlaceholderScreen
                        title="Découvrir"
                        subtitle="Étape 4 : Recette du jour, grille des catégories, recherche debouncée."
                        onOpenProfile={openProfile}
                    />
                )}
            </DiscoverStackNav.Screen>
        </DiscoverStackNav.Navigator>
    )
}

function MyRecipesStack() {
    const openProfile = useOpenProfile()
    return (
        <MyRecipesStackNav.Navigator screenOptions={{ headerShown: false }}>
            <MyRecipesStackNav.Screen name="MyRecipesHome">
                {() => (
                    <PlaceholderScreen
                        title="Mes recettes"
                        subtitle="Étape 5 : Favoris, Créées par moi et Formulaire dynamique."
                        onOpenProfile={openProfile}
                    />
                )}
            </MyRecipesStackNav.Screen>
        </MyRecipesStackNav.Navigator>
    )
}

function ShoppingPlaceholder() {
    const openProfile = useOpenProfile()
    return (
        <PlaceholderScreen
            title="Courses"
            subtitle="Étape 5 : SectionList regroupée par recette + compteur Zustand."
            onOpenProfile={openProfile}
        />
    )
}

function JournalStack() {
    const openProfile = useOpenProfile()
    return (
        <JournalStackNav.Navigator screenOptions={{ headerShown: false }}>
            <JournalStackNav.Screen name="JournalHome">
                {() => (
                    <PlaceholderScreen
                        title="Carnet"
                        subtitle="Étape 6 : Photos VisionCamera, galerie et scan QR."
                        onOpenProfile={openProfile}
                    />
                )}
            </JournalStackNav.Screen>
        </JournalStackNav.Navigator>
    )
}

function AppTabs() {
    const { colors } = useTheme()

    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                },
            }}
        >
            <Tab.Screen name="DiscoverTab" component={DiscoverStack} options={{ title: "Découvrir" }} />
            <Tab.Screen
                name="MyRecipesTab"
                component={MyRecipesStack}
                options={{ title: "Mes recettes" }}
            />
            <Tab.Screen
                name="ShoppingTab"
                component={ShoppingPlaceholder}
                options={{ title: "Courses" }}
            />
            <Tab.Screen name="JournalTab" component={JournalStack} options={{ title: "Carnet" }} />
        </Tab.Navigator>
    )
}

export default AppTabs
