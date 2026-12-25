import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import React, { useMemo, useState } from "react"
import { Image, Pressable, StyleSheet, View } from "react-native"
import { useShallow } from "zustand/react/shallow"
import AtomButton from "@/components/atoms/AtomButton"
import AtomInput from "@/components/atoms/AtomInput"
import AtomText from "@/components/atoms/AtomText"
import CameraCaptureModal from "@/components/organisms/CameraCaptureModal"
import AppLayout from "@/components/templates/AppLayout"
import type { MyRecipesStackParamList } from "@/navigation/types"
import { useAuthStore } from "@/store/useAuthStore"
import { useRecipesStore } from "@/store/useRecipesStore"
import { useTheme } from "@/theme/ThemeContext"
import {
    CATEGORIES,
    CATEGORY_LABELS,
    DIFFICULTIES,
    DIFFICULTY_LABELS,
    type Category,
    type Difficulty,
    type RecipeFormInput,
} from "@/types/recipe.types"
import { pickImageFromGallery } from "@/utils/fileStorage"
import { validateRecipeForm } from "@/utils/validators"

type Props = NativeStackScreenProps<MyRecipesStackParamList, "RecipeForm">

type IngredientRow = {
    keyId: string
    name: string
    quantity: string
    unit: string
}

type StepRow = {
    keyId: string
    text: string
}

function makeKey(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`
}

function RecipeFormScreen(props: Props) {
    const { route, navigation } = props
    const editRecipeId = route.params?.recipeId
    const { colors, radius, spacing } = useTheme()

    const currentUserId = useAuthStore((s) => s.currentUserId)
    const { customByUser, addCustomRecipe, updateCustomRecipe } = useRecipesStore(
        useShallow((s) => ({
            customByUser: s.customByUser,
            addCustomRecipe: s.addCustomRecipe,
            updateCustomRecipe: s.updateCustomRecipe,
        })),
    )

    const existingRecipe = useMemo(() => {
        if (!editRecipeId || !currentUserId) {
            return undefined
        }
        return (customByUser[currentUserId] ?? []).find((r) => r.id === editRecipeId)
    }, [currentUserId, customByUser, editRecipeId])

    const isEditing = Boolean(existingRecipe)

    const [title, setTitle] = useState(existingRecipe?.title ?? "")
    const [category, setCategory] = useState<Category>(existingRecipe?.category ?? "plat")
    const [difficulty, setDifficulty] = useState<Difficulty>(
        existingRecipe?.difficulty ?? "facile",
    )
    const [durationText, setDurationText] = useState(
        existingRecipe ? String(existingRecipe.durationMin) : "20",
    )
    const [servingsText, setServingsText] = useState(
        existingRecipe ? String(existingRecipe.servings) : "2",
    )
    const [image, setImage] = useState(existingRecipe?.image ?? "")
    const [photoError, setPhotoError] = useState<string | null>(null)
    const [cameraVisible, setCameraVisible] = useState(false)

    const [ingredients, setIngredients] = useState<IngredientRow[]>(() =>
        existingRecipe && existingRecipe.ingredients.length > 0
            ? existingRecipe.ingredients.map((ing, idx) => ({
                  keyId: `ing-init-${idx}`,
                  name: ing.name,
                  quantity: String(ing.quantity),
                  unit: ing.unit,
              }))
            : [{ keyId: makeKey("ing"), name: "", quantity: "", unit: "g" }],
    )

    const [steps, setSteps] = useState<StepRow[]>(() =>
        existingRecipe && existingRecipe.steps.length > 0
            ? existingRecipe.steps.map((text, idx) => ({
                  keyId: `step-init-${idx}`,
                  text,
              }))
            : [{ keyId: makeKey("step"), text: "" }],
    )

    const [errors, setErrors] = useState<Record<string, string>>({})

    const handleAddIngredient = () => {
        setIngredients((prev) => [
            ...prev,
            { keyId: makeKey("ing"), name: "", quantity: "", unit: "g" },
        ])
    }

    const handleRemoveIngredient = (keyId: string) => {
        if (ingredients.length <= 1) {
            return
        }
        setIngredients((prev) => prev.filter((row) => row.keyId !== keyId))
    }

    const handleUpdateIngredient = (
        keyId: string,
        field: "name" | "quantity" | "unit",
        value: string,
    ) => {
        setIngredients((prev) =>
            prev.map((row) => (row.keyId === keyId ? { ...row, [field]: value } : row)),
        )
    }

    const handleAddStep = () => {
        setSteps((prev) => [...prev, { keyId: makeKey("step"), text: "" }])
    }

    const handleRemoveStep = (keyId: string) => {
        if (steps.length <= 1) {
            return
        }
        setSteps((prev) => prev.filter((row) => row.keyId !== keyId))
    }

    const handleUpdateStep = (keyId: string, text: string) => {
        setSteps((prev) => prev.map((row) => (row.keyId === keyId ? { ...row, text } : row)))
    }

    const handleSubmit = () => {
        if (!currentUserId) {
            return
        }

        const parsedDuration = Number(durationText.replace(",", "."))
        const parsedServings = Number(servingsText.replace(",", "."))

        const payload: RecipeFormInput = {
            title: title.trim(),
            category,
            difficulty,
            durationMin: parsedDuration,
            servings: parsedServings,
            image: image.trim(),
            ingredients: ingredients.map((row) => ({
                name: row.name.trim(),
                quantity: Number(row.quantity.replace(",", ".")),
                unit: row.unit.trim() || "pièce",
            })),
            steps: steps.map((row) => row.text.trim()),
        }

        const validationErrors = validateRecipeForm(payload)
        setErrors(validationErrors)
        if (Object.keys(validationErrors).length > 0) {
            return
        }

        if (existingRecipe) {
            updateCustomRecipe(currentUserId, existingRecipe.id, payload)
        } else {
            addCustomRecipe(currentUserId, payload)
        }
        navigation.goBack()
    }

    return (
        <AppLayout
            title={isEditing ? "Modifier la recette" : "Nouvelle recette"}
            onBack={() => navigation.goBack()}
            scrollable
        >
            <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
                {image.startsWith("file://") || image.startsWith("content://") ? (
                    <Image
                        source={{ uri: image }}
                        style={[styles.photoPreview, { borderRadius: radius.md }]}
                        resizeMode="cover"
                    />
                ) : (
                    <View
                        style={[
                            styles.photoPlaceholder,
                            {
                                backgroundColor: colors.surfaceAlt,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                padding: spacing.md,
                            },
                        ]}
                    >
                        <AtomText variant="caption" muted align="center">
                            Photo optionnelle de votre recette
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
                        label="Galerie"
                        variant="secondary"
                        onPress={async () => {
                            try {
                                setPhotoError(null)
                                const uri = await pickImageFromGallery()
                                if (uri) {
                                    setImage(uri)
                                }
                            } catch {
                                setPhotoError("Impossible de charger l'image depuis la galerie.")
                            }
                        }}
                        style={styles.flex}
                    />
                </View>

                {photoError ? <AtomText variant="error">{photoError}</AtomText> : null}

                <AtomInput
                    label="Titre"
                    value={title}
                    onChangeText={setTitle}
                    placeholder="Ex. Gratin de pâtes étudiant"
                    error={errors.title}
                />

                <View style={{ gap: spacing.xs }}>
                    <AtomText variant="label">Catégorie</AtomText>
                    <View style={[styles.chipRow, { gap: spacing.xs }]}>
                        {CATEGORIES.map((cat) => {
                            const active = category === cat
                            return (
                                <Pressable
                                    key={cat}
                                    onPress={() => setCategory(cat)}
                                    style={[
                                        styles.chip,
                                        {
                                            backgroundColor: active
                                                ? colors.primary
                                                : colors.surfaceAlt,
                                            borderRadius: radius.full,
                                            paddingHorizontal: spacing.sm + 2,
                                            paddingVertical: spacing.xs + 2,
                                        },
                                    ]}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color: active ? colors.primaryText : colors.text,
                                            fontWeight: "600",
                                        }}
                                    >
                                        {CATEGORY_LABELS[cat]}
                                    </AtomText>
                                </Pressable>
                            )
                        })}
                    </View>
                </View>

                <View style={{ gap: spacing.xs }}>
                    <AtomText variant="label">Difficulté</AtomText>
                    <View style={[styles.chipRow, { gap: spacing.xs }]}>
                        {DIFFICULTIES.map((diff) => {
                            const active = difficulty === diff
                            return (
                                <Pressable
                                    key={diff}
                                    onPress={() => setDifficulty(diff)}
                                    style={[
                                        styles.chip,
                                        {
                                            backgroundColor: active
                                                ? colors.primary
                                                : colors.surfaceAlt,
                                            borderRadius: radius.full,
                                            paddingHorizontal: spacing.sm + 2,
                                            paddingVertical: spacing.xs + 2,
                                        },
                                    ]}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color: active ? colors.primaryText : colors.text,
                                            fontWeight: "600",
                                        }}
                                    >
                                        {DIFFICULTY_LABELS[diff]}
                                    </AtomText>
                                </Pressable>
                            )
                        })}
                    </View>
                </View>

                <View style={[styles.row, { gap: spacing.sm }]}>
                    <View style={styles.flex}>
                        <AtomInput
                            label="Durée (min)"
                            value={durationText}
                            onChangeText={setDurationText}
                            keyboardType="numeric"
                            placeholder="20"
                            error={errors.durationMin}
                        />
                    </View>
                    <View style={styles.flex}>
                        <AtomInput
                            label="Portions (1-8)"
                            value={servingsText}
                            onChangeText={setServingsText}
                            keyboardType="numeric"
                            placeholder="2"
                            error={errors.servings}
                        />
                    </View>
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Ingrédients</AtomText>
                    {errors.ingredients ? (
                        <AtomText variant="error">{errors.ingredients}</AtomText>
                    ) : null}

                    {ingredients.map((row, idx) => (
                        <View
                            key={row.keyId}
                            style={[
                                styles.dynamicCard,
                                {
                                    backgroundColor: colors.surface,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    padding: spacing.sm,
                                    gap: spacing.xs,
                                },
                            ]}
                        >
                            <View style={styles.rowBetween}>
                                <AtomText variant="caption" muted>
                                    Ingrédient {idx + 1}
                                </AtomText>
                                <Pressable
                                    onPress={() => handleRemoveIngredient(row.keyId)}
                                    disabled={ingredients.length <= 1}
                                    hitSlop={8}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color:
                                                ingredients.length <= 1
                                                    ? colors.textMuted
                                                    : colors.danger,
                                        }}
                                    >
                                        Supprimer
                                    </AtomText>
                                </Pressable>
                            </View>

                            <AtomInput
                                value={row.name}
                                onChangeText={(val) =>
                                    handleUpdateIngredient(row.keyId, "name", val)
                                }
                                placeholder="Nom (ex. Pâtes)"
                            />

                            <View style={[styles.row, { gap: spacing.xs }]}>
                                <View style={styles.flex}>
                                    <AtomInput
                                        value={row.quantity}
                                        onChangeText={(val) =>
                                            handleUpdateIngredient(row.keyId, "quantity", val)
                                        }
                                        keyboardType="numeric"
                                        placeholder="Quantité"
                                    />
                                </View>
                                <View style={styles.flex}>
                                    <AtomInput
                                        value={row.unit}
                                        onChangeText={(val) =>
                                            handleUpdateIngredient(row.keyId, "unit", val)
                                        }
                                        placeholder="Unité (g, ml...)"
                                    />
                                </View>
                            </View>
                        </View>
                    ))}

                    <AtomButton
                        label="+ Ajouter un ingrédient"
                        variant="secondary"
                        onPress={handleAddIngredient}
                    />
                </View>

                <View style={{ gap: spacing.sm }}>
                    <AtomText variant="subtitle">Étapes</AtomText>
                    {errors.steps ? <AtomText variant="error">{errors.steps}</AtomText> : null}

                    {steps.map((row, idx) => (
                        <View
                            key={row.keyId}
                            style={[
                                styles.dynamicCard,
                                {
                                    backgroundColor: colors.surface,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    padding: spacing.sm,
                                    gap: spacing.xs,
                                },
                            ]}
                        >
                            <View style={styles.rowBetween}>
                                <AtomText variant="caption" muted>
                                    Étape {idx + 1}
                                </AtomText>
                                <Pressable
                                    onPress={() => handleRemoveStep(row.keyId)}
                                    disabled={steps.length <= 1}
                                    hitSlop={8}
                                >
                                    <AtomText
                                        variant="caption"
                                        style={{
                                            color:
                                                steps.length <= 1
                                                    ? colors.textMuted
                                                    : colors.danger,
                                        }}
                                    >
                                        Supprimer
                                    </AtomText>
                                </Pressable>
                            </View>

                            <AtomInput
                                value={row.text}
                                onChangeText={(val) => handleUpdateStep(row.keyId, val)}
                                placeholder="Décrivez cette étape..."
                                multiline
                                numberOfLines={3}
                            />
                        </View>
                    ))}

                    <AtomButton
                        label="+ Ajouter une étape"
                        variant="secondary"
                        onPress={handleAddStep}
                    />
                </View>

                <AtomButton
                    label={isEditing ? "Enregistrer les modifications" : "Créer la recette"}
                    onPress={handleSubmit}
                />
            </View>

            <CameraCaptureModal
                visible={cameraVisible}
                onClose={() => setCameraVisible(false)}
                onPhotoCaptured={(uri) => {
                    setImage(uri)
                    setPhotoError(null)
                }}
            />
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
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    chip: {
        alignSelf: "flex-start",
    },
    photoPreview: {
        height: 140,
        width: "100%",
    },
    photoPlaceholder: {
        borderWidth: 1,
        borderStyle: "dashed",
        alignItems: "center",
        justifyContent: "center",
    },
    dynamicCard: {
        borderWidth: 1,
    },
})

export default RecipeFormScreen
