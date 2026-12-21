import React, { useEffect, useRef, useState } from "react"
import {
    ActivityIndicator,
    AppState,
    type AppStateStatus,
    Linking,
    Modal,
    StyleSheet,
    View,
} from "react-native"
import { Camera, useCameraDevice, useCameraPermission } from "react-native-vision-camera"
import AtomButton from "@/components/atoms/AtomButton"
import AtomText from "@/components/atoms/AtomText"
import { useTheme } from "@/theme/ThemeContext"
import { savePhotoPermanently } from "@/utils/fileStorage"

type CameraCaptureModalProps = {
    visible: boolean
    onClose: () => void
    onPhotoCaptured: (permanentUri: string) => void
}

function CameraCaptureModal(props: CameraCaptureModalProps) {
    const { visible, onClose, onPhotoCaptured } = props
    const { colors, spacing } = useTheme()

    const cameraRef = useRef<Camera | null>(null)
    const device = useCameraDevice("back")
    const { hasPermission, requestPermission } = useCameraPermission()
    const [appState, setAppState] = useState<string>(AppState.currentState ?? "active")
    const [capturing, setCapturing] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const sub = AppState.addEventListener("change", (nextState) => {
            setAppState(nextState)
        })
        return () => sub.remove()
    }, [])

    useEffect(() => {
        if (visible && !hasPermission) {
            requestPermission()
        }
    }, [hasPermission, requestPermission, visible])

    const handleCapture = async () => {
        if (!cameraRef.current || capturing) {
            return
        }
        setCapturing(true)
        setError(null)
        try {
            const photo = await cameraRef.current.takePhoto()
            const permanentUri = await savePhotoPermanently(`file://${photo.path}`)
            onPhotoCaptured(permanentUri)
            onClose()
        } catch {
            setError("Impossible de capturer ou d'enregistrer la photo.")
        } finally {
            setCapturing(false)
        }
    }

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={[styles.root, { backgroundColor: colors.background }]}>
                {!hasPermission ? (
                    <View style={[styles.centered, { padding: spacing.lg, gap: spacing.md }]}>
                        <AtomText variant="title" align="center">
                            Accès à la caméra requis
                        </AtomText>
                        <AtomText muted align="center">
                            CookNote a besoin de la caméra pour photographier vos plats et vos
                            recettes.
                        </AtomText>
                        <AtomButton label="Autoriser la caméra" onPress={requestPermission} />
                        <AtomButton
                            label="Ouvrir les réglages"
                            variant="secondary"
                            onPress={() => Linking.openSettings()}
                        />
                        <AtomButton label="Fermer" variant="ghost" onPress={onClose} />
                    </View>
                ) : !device ? (
                    <View style={[styles.centered, { padding: spacing.lg, gap: spacing.md }]}>
                        <AtomText variant="subtitle" align="center">
                            Aucune caméra arrière détectée.
                        </AtomText>
                        <AtomButton label="Fermer" variant="secondary" onPress={onClose} />
                    </View>
                ) : (
                    <View style={styles.cameraContainer}>
                        <Camera
                            ref={cameraRef}
                            style={StyleSheet.absoluteFill}
                            device={device}
                            isActive={visible && appState === "active"}
                            photo
                        />

                        <View style={[styles.topBar, { padding: spacing.md }]}>
                            <AtomButton label="Fermer" variant="secondary" onPress={onClose} />
                        </View>

                        <View style={[styles.bottomBar, { padding: spacing.lg, gap: spacing.sm }]}>
                            {error ? (
                                <AtomText variant="error" align="center">
                                    {error}
                                </AtomText>
                            ) : null}
                            {capturing ? (
                                <ActivityIndicator size="large" color={colors.primary} />
                            ) : (
                                <AtomButton label="Prendre la photo" onPress={handleCapture} />
                            )}
                        </View>
                    </View>
                )}
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    cameraContainer: {
        flex: 1,
        justifyContent: "space-between",
    },
    topBar: {
        alignItems: "flex-start",
        paddingTop: 40,
    },
    bottomBar: {
        paddingBottom: 36,
    },
})

export default CameraCaptureModal
