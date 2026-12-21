import { NavigationContainer } from "@react-navigation/native"
import React from "react"
import { SafeAreaProvider } from "react-native-safe-area-context"
import RootNavigator from "@/navigation/RootNavigator"
import { ThemeProvider } from "@/theme/ThemeContext"

function App() {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <NavigationContainer>
                    <RootNavigator />
                </NavigationContainer>
            </ThemeProvider>
        </SafeAreaProvider>
    )
}

export default App
