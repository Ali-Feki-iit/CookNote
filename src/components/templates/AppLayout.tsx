import React from "react"
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import AppHeader from "@/components/organisms/AppHeader"
import { useTheme } from "@/theme/ThemeContext"

type AppLayoutProps = {
    title?: string
    onBack?: () => void
    rightActionLabel?: string
    onRightAction?: () => void
    scrollable?: boolean
    padded?: boolean
    children: React.ReactNode
}

function AppLayout(props: AppLayoutProps) {
    const {
        title,
        onBack,
        rightActionLabel,
        onRightAction,
        scrollable = false,
        padded = true,
        children,
    } = props
    const { colors, isDark, spacing } = useTheme()
    const insets = useSafeAreaInsets()

    const contentStyle = [
        styles.content,
        padded ? { padding: spacing.md } : null,
    ]

    return (
        <View
            style={[
                styles.root,
                {
                    backgroundColor: colors.background,
                    paddingTop: insets.top,
                    paddingBottom: insets.bottom,
                },
            ]}
        >
            <StatusBar
                barStyle={isDark ? "light-content" : "dark-content"}
                backgroundColor={colors.surface}
            />

            {title ? (
                <AppHeader
                    title={title}
                    onBack={onBack}
                    rightActionLabel={rightActionLabel}
                    onRightAction={onRightAction}
                />
            ) : null}

            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                {scrollable ? (
                    <ScrollView
                        contentContainerStyle={contentStyle}
                        keyboardShouldPersistTaps="handled"
                    >
                        {children}
                    </ScrollView>
                ) : (
                    <View style={[styles.flex, ...contentStyle]}>{children}</View>
                )}
            </KeyboardAvoidingView>
        </View>
    )
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    content: {
        flexGrow: 1,
    },
})

export default AppLayout