import React from "react"
import { View } from "react-native"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import AppLayout from "@/components/templates/AppLayout"
import { useAuthStore, useCurrentUser } from "@/store/useAuthStore"
import { useTheme } from "@/theme/ThemeContext"

type PlaceholderScreenProps = {
    title: string
    subtitle: string
    onOpenProfile?: () => void
    onBack?: () => void
    showLogout?: boolean
}

function PlaceholderScreen(props: PlaceholderScreenProps) {
    const { title, subtitle, onOpenProfile, onBack, showLogout = false } = props
    const { spacing } = useTheme()
    const user = useCurrentUser()
    const logout = useAuthStore((s) => s.logout)

    return (
        <AppLayout
            title={title}
            onBack={onBack}
            rightActionLabel={onOpenProfile ? "Profil" : undefined}
            onRightAction={onOpenProfile}
        >
            <View style={{ gap: spacing.md }}>
                <AtomText variant="title">{title}</AtomText>
                <AtomText muted>{subtitle}</AtomText>
                {user ? (
                    <AtomText variant="caption" muted>
                        Connecté : {user.name} ({user.email})
                    </AtomText>
                ) : null}
                {showLogout ? (
                    <AtomButton label="Se déconnecter" variant="danger" onPress={logout} />
                ) : null}
            </View>
        </AppLayout>
    )
}

export default PlaceholderScreen
