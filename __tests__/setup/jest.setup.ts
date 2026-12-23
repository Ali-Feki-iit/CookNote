jest.mock("react-native-mmkv", () => {
    const store = new Map<string, string>()

    return {
        createMMKV: () => ({
            set: (key: string, value: string | number | boolean) => {
                store.set(key, String(value))
            },
            getString: (key: string) => store.get(key),
            remove: (key: string) => store.delete(key),
            clearAll: () => store.clear(),
        }),
    }
})

jest.mock("react-native-bootsplash", () => ({
    hide: jest.fn(() => Promise.resolve()),
    isVisible: jest.fn(() => Promise.resolve(false)),
    useHideAnimation: jest.fn(),
}))

jest.mock("react-native-vision-camera", () => ({
    Camera: () => null,
    useCameraDevice: () => undefined,
    useCameraPermission: () => ({
        hasPermission: false,
        requestPermission: jest.fn(() => Promise.resolve(false)),
    }),
    useCodeScanner: () => ({}),
}))

jest.mock("react-native-image-picker", () => ({
    launchImageLibrary: jest.fn(() => Promise.resolve({ didCancel: true })),
}))

jest.mock("@dr.pogodin/react-native-fs", () => ({
    DocumentDirectoryPath: "/mock/documents",
    exists: jest.fn(() => Promise.resolve(true)),
    mkdir: jest.fn(() => Promise.resolve()),
    copyFile: jest.fn(() => Promise.resolve()),
}))
