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
import {
    validateEmail,
    validateName,
    validatePassword,
    validatePasswordConfirm,
} from "@/utils/validators"

type Props = NativeStackScreenProps<AuthStackParamList, "Register">

type FieldState = { value: string; error?: string }

function RegisterScreen(props: Props) {
    const { navigation } = props
    const { spacing, colors } = useTheme()

    const { register, status, error, clearError } = useAuthStore(
        useShallow((s) => ({
            register: s.register,
            status: s.status,
            error: s.error,
            clearError: s.clearError,
        })),
    )

    const [name, setName] = useState<FieldState>({ value: "" })
    const [email, setEmail] = useState<FieldState>({ value: "" })
    const [password, setPassword] = useState<FieldState>({ value: "" })
    const [confirm, setConfirm] = useState<FieldState>({ value: "" })
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = async () => {
        const nameErr = validateName(name.value) ?? undefined
        const emailErr = validateEmail(email.value) ?? undefined
        const passErr = validatePassword(password.value) ?? undefined
        const confirmErr = validatePasswordConfirm(password.value, confirm.value) ?? undefined

        setName((prev) => ({ ...prev, error: nameErr }))
        setEmail((prev) => ({ ...prev, error: emailErr }))
        setPassword((prev) => ({ ...prev, error: passErr }))
        setConfirm((prev) => ({ ...prev, error: confirmErr }))

        if (nameErr || emailErr || passErr || confirmErr) {
            return
        }

        await register({
            name: name.value,
            email: email.value,
            password: password.value,
        })
    }

    return (
        <AppLayout title="Inscription" onBack={() => navigation.goBack()} scrollable>
            <View style={{ gap: spacing.md, marginTop: spacing.sm }}>
                <AtomText variant="title">Créer un compte local</AtomText>

                <AtomInput
                    label="Nom"
                    value={name.value}
                    onChangeText={(value) => setName({ value, error: validateName(value) ?? undefined })}
                    placeholder="Ali"
                    error={name.error}
                />

                <AtomInput
                    label="Email"
                    value={email.value}
                    onChangeText={(value) => {
                        setEmail({ value, error: validateEmail(value) ?? undefined })
                        if (error) clearError()
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="etudiant@exemple.com"
                    error={email.error}
                />

                <AtomInput
                    label="Mot de passe (≥ 8 caractères)"
                    value={password.value}
                    onChangeText={(value) => {
                        setPassword({ value, error: validatePassword(value) ?? undefined })
                        if (confirm.value.length > 0) {
                            setConfirm((prev) => ({
                                ...prev,
                                error: validatePasswordConfirm(value, prev.value) ?? undefined,
                            }))
                        }
                    }}
                    secureTextEntry={!showPassword}
                    placeholder="••••••••"
                    error={password.error}
                    rightElement={
                        <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                            <AtomText variant="caption" style={{ color: colors.primary }}>
                                {showPassword ? "Masquer" : "Afficher"}
                            </AtomText>
                        </Pressable>
                    }
                />

                <AtomInput
                    label="Confirmer le mot de passe"
                    value={confirm.value}
                    onChangeText={(value) =>
                        setConfirm({
                            value,
                            error: validatePasswordConfirm(password.value, value) ?? undefined,
                        })
                    }
                    secureTextEntry={!showPassword}
                    placeholder="••••••••"
                    error={confirm.error}
                />

                {error ? <AtomText variant="error">{error}</AtomText> : null}

                <AtomButton
                    label="Créer mon compte"
                    onPress={handleSubmit}
                    loading={status === "loading"}
                />
            </View>
        </AppLayout>
    )
}

export default RegisterScreen
