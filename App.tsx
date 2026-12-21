import React, { useState } from "react"
import { View } from "react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import AtomBadge from "@/components/atoms/AtomBadge"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import RatingStars from "@/components/molecules/RatingStars"
import SearchBar from "@/components/molecules/SearchBar"
import AppLayout from "@/components/templates/AppLayout"
import { ThemeProvider, useTheme } from "@/theme/ThemeContext"

function DemoScreen() {
    const { mode, toggleTheme, spacing } = useTheme()
    const [search, setSearch] = useState("")
    const [rating, setRating] = useState(4)

    return (
        <AppLayout
            title="CookNote — Design System"
            rightActionLabel={mode === "dark" ? "Clair" : "Sombre"}
            onRightAction={toggleTheme}
            scrollable
        >
            <View style={{ gap: spacing.md }}>
                <AtomText variant="title">Design System opérationnel</AtomText>
                <AtomBadge label={`Thème actif : ${mode}`} tone="primary" />
                <SearchBar value={search} onChangeText={setSearch} />
                <RatingStars rating={rating} onChange={setRating} />
                <AtomButton label="Basculer Clair / Sombre (MMKV)" onPress={toggleTheme} />
            </View>
        </AppLayout>
    )
}

function App() {
    return (
        <SafeAreaProvider>
            <ThemeProvider>
                <DemoScreen />
            </ThemeProvider>
        </SafeAreaProvider>
    )
}

export default App