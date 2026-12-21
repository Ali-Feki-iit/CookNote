import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useState } from "react"
import { Pressable, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomInput from "@/components/atoms/AtomInput"
import AtomText from "@/components/atoms/AtomText"
import AppLayout from "@/components/templates/AppLayout"
import type { AuthStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useTheme } from "@/theme/ThemeContext"
import { validateEmail } from "@/utils/validators"

type Props = NativeStackScreenProps<AuthStackParamList, "Login">

function LoginScreen(props: Props) {
    const { navigation } = props
    const { spacing, colors } = useTheme()

    const { login, status, error, clearError } = useAuthStore(
        useShallow((s) => ({
            login: s.login,
            status: s.status,
            error: s.error,
            clearError: s.clearError,
        })),
    )

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [emailError, setEmailError] = useState<string | undefined>(undefined)

    const handleSubmit = async () => {
        const emailValidation = validateEmail(email)
        if (emailValidation) {
            setEmailError(emailValidation)
            return
        }
        setEmailError(undefined)
        await login({ email, password })
    }

    return (
        <AppLayout title="Connexion" scrollable>
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
                <AtomText variant="title">Bienvenue sur CookNote</AtomText>
                <AtomText muted>Connecte-toi pour retrouver tes recettes et ton carnet.</AtomText>

                <AtomInput
                    label="Email"
                    value={email}
                    onChangeText={(text) => {
                        setEmail(text)
                        if (emailError) setEmailError(undefined)
                        if (error) clearError()
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="etudiant@exemple.com"
                    error={emailError}
                />

                <AtomInput
                    label="Mot de passe"
                    value={password}
                    onChangeText={(text) => {
                        setPassword(text)
                        if (error) clearError()
                    }}
                    secureTextEntry={!showPassword}
                    placeholder="••••••••"
                    rightElement={
                        <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                            <AtomText variant="caption" style={{ color: colors.primary }}>
                                {showPassword ? "Masquer" : "Afficher"}
                            </AtomText>
                        </Pressable>
                    }
                />

                {error ? <AtomText variant="error">{error}</AtomText> : null}

                <AtomButton
                    label="Se connecter"
                    onPress={handleSubmit}
                    loading={status === "loading"}
                    disabled={!email.trim() || !password}
                />

                <AtomButton
                    label="Pas encore de compte ? S'inscrire"
                    variant="ghost"
                    onPress={() => {
                        clearError()
                        navigation.navigate("Register")
                    }}
                />
            </View>
        </AppLayout>
    )
}

export default LoginScreen
