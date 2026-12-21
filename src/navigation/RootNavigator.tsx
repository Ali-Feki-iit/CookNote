import { createNativeStackNavigator } from "@react-navigation/native-stack"
import React from "react"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import AppTabs from "@/navigation/AppTabs"
import AuthStack from "@/navigation/AuthStack"
import type { PrivateRootStackParamList } from "@/navigation/types"
import PlaceholderScreen from "@/screens/PlaceholderScreen"
import { useAuthStore } from "@/store/useAuthStore"

const PrivateStack = createNativeStackNavigator<PrivateRootStackParamList>()

function RootNavigator() {
    const hasHydrated = useAuthStore((s) => s._hasHydrated)
    const isAuthenticated = useAuthStore((s) => s.currentUserId !== null)

    if (!hasHydrated) {
        return <StatusFeedback kind="loading" message="Restauration de la session..." />
    }

    if (!isAuthenticated) {
        return <AuthStack />
    }

    return (
        <PrivateStack.Navigator screenOptions={{ headerShown: false }}>
            <PrivateStack.Screen name="MainTabs" component={AppTabs} />
            <PrivateStack.Screen name="Profile">
                {({ navigation }) => (
                    <PlaceholderScreen
                        title="Profil"
                        subtitle="Étape 7 : Thème, statistiques, simulation d'erreurs."
                        onBack={() => navigation.goBack()}
                        showLogout
                    />
                )}
            </PrivateStack.Screen>
            <PrivateStack.Screen name="QRScannerModal" options={{ presentation: "modal" }}>
                {({ navigation }) => (
                    <PlaceholderScreen
                        title="Scanner un QR Code"
                        subtitle="Étape 6 : VisionCamera QR cooknote://recipe/{id}."
                        onBack={() => navigation.goBack()}
                    />
                )}
            </PrivateStack.Screen>
        </PrivateStack.Navigator>
    )
}

export default RootNavigator
