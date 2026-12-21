import { useIsFocused } from "@react-navigation/native"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useCallback, useEffect, useRef, useState } from "react"
import { ActivityIndicator, AppState, type AppStateStatus, Linking, StyleSheet, View } from "react-native"
import {
    Camera,
    useCameraDevice,
    useCameraPermission,
    useCodeScanner,
    type Code,
} from "react-native-vision-camera"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import AppLayout from "@/components/templates/AppLayout"
import type { PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"

type Props = NativeStackScreenProps<PrivateRootStackParamList, "QRScannerModal">

const COOKNOTE_QR_REGEX = /^cooknote:\/\/recipe\/([^/\s]+)$/i

function QRScannerModal(props: Props) {
    const { navigation } = props
    const { colors, radius, spacing } = useTheme()
    const isFocused = useIsFocused()
    const currentUserId = useAuthStore((s) => s.currentUserId)

    const device = useCameraDevice("back")
    const { hasPermission, requestPermission } = useCameraPermission()
    const [appState, setAppState] = useState<string>(AppState.currentState ?? "active")
    const [processing, setProcessing] = useState(false)
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const lockRef = useRef(false)

    useEffect(() => {
        const sub = AppState.addEventListener("change", (nextState) => {
            setAppState(nextState)
        })
        return () => sub.remove()
    }, [])

    useEffect(() => {
        if (!hasPermission) {
            requestPermission()
        }
    }, [hasPermission, requestPermission])

    const handleReset = useCallback(() => {
        lockRef.current = false
        setProcessing(false)
        setErrorMessage(null)
    }, [])

    const onCodeScanned = useCallback(
        async (codes: Code[]) => {
            if (lockRef.current || processing) {
                return
            }
            const firstValue = codes[0]?.value?.trim()
            if (!firstValue) {
                return
            }

            lockRef.current = true
            const match = COOKNOTE_QR_REGEX.exec(firstValue)
            const recipeId = match?.[1]

            if (!recipeId) {
                setErrorMessage("QR code non reconnu par CookNote")
                return
            }

            setProcessing(true)
            setErrorMessage(null)
            try {
                const recipe = await useRecipesStore
                    .getState()
                    .fetchRecipeById(recipeId, currentUserId)

                navigation.navigate("MainTabs", {
                    screen: "JournalTab",
                    params: {
                        screen: "NewJournalEntry",
                        params: { preselectedRecipeId: recipe.id },
                    },
                })
            } catch (err) {
                if (err instanceof Error && err.name === "RecipeNotFoundError") {
                    setErrorMessage(`Aucune recette trouvée pour l'identifiant "${recipeId}".`)
                } else {
                    setErrorMessage(`Aucune recette trouvée pour l'identifiant "${recipeId}".`)
                }
            } finally {
                setProcessing(false)
            }
        },
        [currentUserId, navigation, processing],
    )

    const codeScanner = useCodeScanner({
        codeTypes: ["qr"],
        onCodeScanned,
    })

    return (
        <AppLayout title="Scanner un QR Code" onBack={() => navigation.goBack()} scrollable={false}>
            {!hasPermission ? (
                <View style={[styles.centered, { gap: spacing.md }]}>
                    <AtomText variant="subtitle" align="center">
                        Permission caméra refusée
                    </AtomText>
                    <AtomText muted align="center">
                        Autorisez la caméra pour scanner un QR code de recette CookNote.
                    </AtomText>
                    <AtomButton label="Autoriser la caméra" onPress={requestPermission} />
                    <AtomButton
                        label="Ouvrir les réglages"
                        variant="secondary"
                        onPress={() => Linking.openSettings()}
                    />
                </View>
            ) : !device ? (
                <View style={[styles.centered, { gap: spacing.md }]}>
                    <AtomText variant="subtitle" align="center">
                        Caméra arrière indisponible.
                    </AtomText>
                </View>
            ) : (
                <View style={[styles.cameraWrapper, { borderRadius: radius.lg }]}>
                    <Camera
                        style={StyleSheet.absoluteFill}
                        device={device}
                        isActive={isFocused && appState === "active" && !errorMessage}
                        codeScanner={codeScanner}
                    />

                    <View
                        style={[
                            styles.overlay,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                                gap: spacing.sm,
                            },
                        ]}
                    >
                        {processing ? (
                            <View style={[styles.rowCenter, { gap: spacing.sm }]}>
                                <ActivityIndicator color={colors.primary} />
                                <AtomText>Recherche de la recette...</AtomText>
                            </View>
                        ) : errorMessage ? (
                            <View style={{ gap: spacing.sm }}>
                                <AtomText variant="error" align="center">
                                    {errorMessage}
                                </AtomText>
                                <AtomButton
                                    label={
                                        errorMessage.startsWith("Aucune recette")
                                            ? "Scanner un autre QR"
                                            : "Réessayer"
                                    }
                                    onPress={handleReset}
                                />
                            </View>
                        ) : (
                            <AtomText variant="caption" muted align="center">
                                Visez un QR code au format cooknote://recipe/r-001
                            </AtomText>
                        )}
                    </View>
                </View>
            )}
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    cameraWrapper: {
        flex: 1,
        overflow: "hidden",
        justifyContent: "flex-end",
        padding: 16,
    },
    overlay: {
        borderWidth: 1,
    },
    rowCenter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
})

export default QRScannerModal
