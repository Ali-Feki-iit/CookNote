import { copyFile, DocumentDirectoryPath, exists, mkdir } from "@dr.pogodin/react-native-fs"
import { launchImageLibrary } from "react-native-image-picker"

const PHOTOS_DIR = `${DocumentDirectoryPath}/cooknote_photos`

export async function savePhotoPermanently(sourceUri: string): Promise<string> {
    const dirExists = await exists(PHOTOS_DIR)
    if (!dirExists) {
        await mkdir(PHOTOS_DIR)
    }

    const normalizedSource = sourceUri.startsWith("file://")
        ? sourceUri.slice("file://".length)
        : sourceUri

    const destPath = `${PHOTOS_DIR}/photo_${Date.now()}.jpg`
    await copyFile(normalizedSource, destPath)

    return `file://${destPath}`
}

export async function pickImageFromGallery(): Promise<string | null> {
    const result = await launchImageLibrary({
        mediaType: "photo",
        selectionLimit: 1,
        quality: 0.8,
    })

    if (result.errorCode) {
        throw new Error(result.errorMessage ?? result.errorCode)
    }

    if (result.didCancel || !result.assets || result.assets.length === 0) {
        return null
    }

    const firstAsset = result.assets[0]
    if (!firstAsset?.uri) {
        return null
    }

    return savePhotoPermanently(firstAsset.uri)
}
