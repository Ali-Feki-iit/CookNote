import React, { createContext, useCallback, useContext, useMemo, useState } from "react"
import { mmkv } from "@/store/storage"
import { darkColors, lightColors, type ThemeColors, type ThemeMode } from "@/theme/colors"
import { radius, spacing, type ThemeRadius, type ThemeSpacing } from "@/theme/spacing"
import { typography, type ThemeTypography } from "@/theme/typography"

const THEME_STORAGE_KEY = "cooknote.theme.mode"

type ThemeContextValue = {
    mode: ThemeMode
    isDark: boolean
    colors: ThemeColors
    spacing: ThemeSpacing
    radius: ThemeRadius
    typography: ThemeTypography
    toggleTheme: () => void
    setMode: (nextMode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function readInitialMode(): ThemeMode {
    const stored = mmkv.getString(THEME_STORAGE_KEY)
    return stored === "dark" ? "dark" : "light"
}

type ThemeProviderProps = {
    children: React.ReactNode
}

export function ThemeProvider(props: ThemeProviderProps) {
    const { children } = props
    const [mode, setModeState] = useState<ThemeMode>(readInitialMode)

    const setMode = useCallback((nextMode: ThemeMode) => {
        setModeState(nextMode)
        mmkv.set(THEME_STORAGE_KEY, nextMode)
    }, [])

    const toggleTheme = useCallback(() => {
        setModeState((prev) => {
            const nextMode: ThemeMode = prev === "dark" ? "light" : "dark"
            mmkv.set(THEME_STORAGE_KEY, nextMode)
            return nextMode
        })
    }, [])

    const value = useMemo<ThemeContextValue>(() => {
        const isDark = mode === "dark"
        return {
            mode,
            isDark,
            colors: isDark ? darkColors : lightColors,
            spacing,
            radius,
            typography,
            toggleTheme,
            setMode,
        }
    }, [mode, setMode, toggleTheme])

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
}
