import { useNavigation } from "@react-navigation/native"
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useEffect, useMemo, useState } from "react"
import { FlatList, Image, Modal, Pressable, StyleSheet, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomInput from "@/components/atoms/AtomInput"
import AtomText from "@/components/atoms/AtomText"
import RatingStars from "@/components/molecules/RatingStars"
import StatusFeedback from "@/components/molecules/StatusFeedback"
import CameraCaptureModal from "@/components/organisms/CameraCaptureModal"
import AppLayout from "@/components/templates/AppLayout"
import type { JournalStackParamList, PrivateRootStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useJournalStore } from "@/store/useJournalStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"
import type { Recipe } from "@/types/recipe.types"
import { pickImageFromGallery } from "@/utils/fileStorage"

type Props = NativeStackScreenProps<JournalStackParamList, "NewJournalEntry">

function getTodayDateString(): string {
    return new Date().toISOString().slice(0, 10)
}

function NewJournalEntryScreen(props: Props) {
    const { route, navigation } = props
    const preselectedRecipeId = route.params?.preselectedRecipeId
    const rootNavigation = useNavigation<NativeStackNavigationProp<PrivateRootStackParamList>>()
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const addEntry = useJournalStore((s) => s.addEntry)
    const { catalog, catalogStatus, catalogError, customByUser, fetchCatalog } = useRecipesStore(
        useShallow((s) => ({
            catalog: s.catalog,
            catalogStatus: s.catalogStatus,
            catalogError: s.catalogError,
            customByUser: s.customByUser,
            fetchCatalog: s.fetchCatalog,
        })),
    )

    useEffect(() => {
        if (catalog.length === 0) {
            fetchCatalog()
        }
    }, [catalog.length, fetchCatalog])

    const allRecipes = useMemo<Recipe[]>(() => {
        const custom = currentUserId ? (customByUser[currentUserId] ?? []) : []
        return [...custom, ...catalog]
    }, [catalog, currentUserId, customByUser])

    const [selectedRecipeId, setSelectedRecipeId] = useState<string>(preselectedRecipeId ?? "")
    const [recipePickerVisible, setRecipePickerVisible] = useState(false)
    const [cameraVisible, setCameraVisible] = useState(false)
    const [photoUri, setPhotoUri] = useState("")
    const [rating, setRating] = useState(5)
    const [date, setDate] = useState(getTodayDateString)
    const [comment, setComment] = useState("")
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (preselectedRecipeId) {
            setSelectedRecipeId(preselectedRecipeId)
        }
    }, [preselectedRecipeId])

    const selectedRecipe = useMemo(
        () => allRecipes.find((r) => r.id === selectedRecipeId),
        [allRecipes, selectedRecipeId],
    )

    const handlePickGallery = async () => {
        try {
            const uri = await pickImageFromGallery()
            if (uri) {
                setPhotoUri(uri)
                setError(null)
            }
        } catch {
            setError("Impossible de charger l'image depuis la galerie.")
        }
    }

    const handleSubmit = () => {
        if (!currentUserId) {
            return
        }
        if (!selectedRecipe) {
            setError("Veuillez choisir une recette.")
            return
        }
        if (!photoUri) {
            setError("Veuillez prendre ou sélectionner une photo du plat.")
            return
        }
        if (rating < 1 || rating > 5) {
            setError("La note doit être comprise entre 1 et 5.")
            return
        }

        addEntry(currentUserId, {
            recipeId: selectedRecipe.id,
            recipeTitle: selectedRecipe.title,
            photoUri,
            date: date.trim() || getTodayDateString(),
            rating,
            comment: comment.trim(),
        })
        navigation.goBack()
    }

    return (
        <AppLayout title="Nouvelle entrée" onBack={() => navigation.goBack()} scrollable>
            <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
                <View style={{ gap: spacing.xs }}>
                    <AtomText variant="label">Recette associée</AtomText>
                    <View
                        style={[
                            styles.selectedBox,
                            {
                                backgroundColor: colors.surface,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                            },
                        ]}
                    >
                        <AtomText variant="label">
                            {selectedRecipe ? selectedRecipe.title : "Aucune recette sélectionnée"}
                        </AtomText>
                    </View>
                    <View style={[styles.row, { gap: spacing.sm }]}>
                        <AtomButton
                            label="Choisir une recette"
                            variant="secondary"
                            onPress={() => setRecipePickerVisible(true)}
                            style={styles.flex}
                        />
                        <AtomButton
                            label="Scanner un QR code"
                            variant="secondary"
                            onPress={() => rootNavigation.navigate("QRScannerModal")}
                            style={styles.flex}
                        />
                    </View>
                </View>

                <View style={{ gap: spacing.xs }}>
                    <AtomText variant="label">Photo du plat</AtomText>
                    {photoUri ? (
                        <Image
                            source={{ uri: photoUri }}
                            style={[styles.preview, { borderRadius: radius.md }]}
                            resizeMode="cover"
                        />
                    ) : (
                        <View
                            style={[
                                styles.placeholder,
                                {
                                    backgroundColor: colors.surfaceAlt,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    padding: spacing.lg,
                                },
                            ]}
                        >
                            <AtomText variant="caption" muted align="center">
                                Aucune photo sélectionnée
                            </AtomText>
                        </View>
                    )}

                    <View style={[styles.row, { gap: spacing.sm }]}>
                        <AtomButton
                            label="Prendre une photo"
                            variant="secondary"
                            onPress={() => setCameraVisible(true)}
                            style={styles.flex}
                        />
                        <AtomButton
                            label="Choisir dans la galerie"
                            variant="secondary"
                            onPress={handlePickGallery}
                            style={styles.flex}
                        />
                    </View>
                </View>

                <View style={{ gap: spacing.xs }}>
                    <AtomText variant="label">Note ({rating} / 5)</AtomText>
                    <RatingStars rating={rating} onChange={setRating} size={30} />
                </View>

                <AtomInput
                    label="Date (YYYY-MM-DD)"
                    value={date}
                    onChangeText={setDate}
                    placeholder="2026-12-21"
                />

                <AtomInput
                    label="Commentaire"
                    value={comment}
                    onChangeText={setComment}
                    placeholder="Notes de dégustation, astuces..."
                    multiline
                    numberOfLines={4}
                />

                {error ? <AtomText variant="error">{error}</AtomText> : null}

                <AtomButton label="Enregistrer dans le carnet" onPress={handleSubmit} />
            </View>

            <CameraCaptureModal
                visible={cameraVisible}
                onClose={() => setCameraVisible(false)}
                onPhotoCaptured={(uri) => {
                    setPhotoUri(uri)
                    setError(null)
                }}
            />

            <Modal
                visible={recipePickerVisible}
                animationType="slide"
                onRequestClose={() => setRecipePickerVisible(false)}
            >
                <AppLayout
                    title="Choisir une recette"
                    onBack={() => setRecipePickerVisible(false)}
                    scrollable={false}
                >
                    {allRecipes.length === 0 && catalogStatus === "loading" ? (
                        <StatusFeedback kind="loading" message="Chargement des recettes..." />
                    ) : allRecipes.length === 0 && catalogStatus === "error" ? (
                        <StatusFeedback
                            kind="error"
                            message={catalogError ?? "Impossible de charger les recettes."}
                            onRetry={fetchCatalog}
                        />
                    ) : (
                        <FlatList
                            data={allRecipes}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <Pressable
                                    onPress={() => {
                                        setSelectedRecipeId(item.id)
                                        setRecipePickerVisible(false)
                                        setError(null)
                                    }}
                                    style={[
                                        styles.pickerRow,
                                        {
                                            backgroundColor:
                                                item.id === selectedRecipeId
                                                    ? colors.surfaceAlt
                                                    : colors.surface,
                                            borderColor: colors.border,
                                            borderRadius: radius.md,
                                            padding: spacing.md,
                                        },
                                    ]}
                                >
                                    <AtomText variant="label">{item.title}</AtomText>
                                </Pressable>
                            )}
                            ListFooterComponent={
                                catalogStatus === "loading" ? (
                                    <StatusFeedback
                                        kind="loading"
                                        message="Chargement du catalogue..."
                                    />
                                ) : catalogStatus === "error" ? (
                                    <StatusFeedback
                                        kind="error"
                                        message={
                                            catalogError ?? "Impossible de charger le catalogue."
                                        }
                                        onRetry={fetchCatalog}
                                    />
                                ) : undefined
                            }
                            contentContainerStyle={{ gap: spacing.xs, paddingBottom: spacing.lg }}
                        />
                    )}
                </AppLayout>
            </Modal>
        </AppLayout>
    )
}

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    row: {
        flexDirection: "row",
    },
    selectedBox: {
        borderWidth: 1,
    },
    preview: {
        width: "100%",
        height: 180,
    },
    placeholder: {
        borderWidth: 1,
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
    },
    pickerRow: {
        borderWidth: 1,
    },
})

export default NewJournalEntryScreen
