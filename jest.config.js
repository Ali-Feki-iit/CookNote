module.exports = {
    preset: "@react-native/jest-preset",
    setupFiles: ["<rootDir>/__tests__/setup/jest.setup.ts"],
    testPathIgnorePatterns: ["/node_modules/", "/__tests__/setup/"],
    moduleNameMapper: {
        "^@/(.*)$": "<rootDir>/src/$1",
        "^@assets/(.*)$": "<rootDir>/assets/$1",
    },
    transformIgnorePatterns: [
        "node_modules/(?!(react-native|@react-native|@react-navigation|react-native-safe-area-context|react-native-screens|react-native-vision-camera|react-native-bootsplash|react-native-image-picker|@dr\\.pogodin/react-native-fs)/)",
    ],
}
