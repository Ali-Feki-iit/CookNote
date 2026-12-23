import { createNativeStackNavigator } from "@react-navigation/native-stack"
import React, { useEffect } from "react"
import BootSplash from "react-native-bootsplash"
import { useAppHydration } from "@/hooks/useAppHydration"
import AppTabs from "@/navigation/AppTabs"
import AuthStack from "@/navigation/AuthStack"
import type { PrivateRootStackParamList } from "@/navigation/types"
import QRScannerModal from "@/screens/journal/QRScannerModal"
import ProfileScreen from "@/screens/profile/ProfileScreen"
import { useAuthStore } from "@/store/useAuthStore"

const PrivateStack = createNativeStackNavigator<PrivateRootStackParamList>()

function RootNavigator() {
    const isHydrated = useAppHydration()
    const isAuthenticated = useAuthStore((s) => s.currentUserId !== null)

    useEffect(() => {
        if (isHydrated) {
            BootSplash.hide({ fade: true }).catch(() => {})
        }
    }, [isHydrated])

    if (!isHydrated) {
        return null
    }

    if (!isAuthenticated) {
        return <AuthStack />
    }

    return (
        <PrivateStack.Navigator screenOptions={{ headerShown: false }}>
            <PrivateStack.Screen name="MainTabs" component={AppTabs} />
            <PrivateStack.Screen name="Profile" component={ProfileScreen} />
            <PrivateStack.Screen
                name="QRScannerModal"
                component={QRScannerModal}
                options={{ presentation: "modal" }}
            />
        </PrivateStack.Navigator>
    )
}

export default RootNavigator
