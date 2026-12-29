import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { zustandMmkvStorage } from "@/store/storage"
import type { LoginPayload, RegisterPayload, StoredUser, User } from "@/types/user.types"
import { generateSalt, generateUserId, hashPassword, verifyPassword } from "@/utils/crypto"

type AuthStatus = "idle" | "loading" | "success" | "error"

type AuthState = {
    users: StoredUser[]
    currentUserId: string | null
    status: AuthStatus
    error: string | null
    _hasHydrated: boolean
    register: (payload: RegisterPayload) => Promise<void>
    login: (payload: LoginPayload) => Promise<void>
    logout: () => void
    deleteCurrentAccount: () => string | null
    clearError: () => void
    setHasHydrated: (hydrated: boolean) => void
}

function normalizeEmail(email: string): string {
    return email.trim().toLowerCase()
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            users: [],
            currentUserId: null,
            status: "idle",
            error: null,
            _hasHydrated: false,

            setHasHydrated: (hydrated) => {
                set({ _hasHydrated: hydrated })
            },

            clearError: () => {
                set({ error: null, status: "idle" })
            },

            register: async (payload) => {
                set({ status: "loading", error: null })
                try {
                    const email = normalizeEmail(payload.email)
                    const existing = get().users.some((u) => u.email === email)
                    if (existing) {
                        set({
                            status: "error",
                            error: "Un compte existe déjà avec cet email.",
                        })
                        return
                    }

                    const salt = generateSalt()
                    const passwordHash = await hashPassword(payload.password, salt)
                    const newUser: StoredUser = {
                        id: generateUserId(),
                        name: payload.name.trim(),
                        email,
                        createdAt: new Date().toISOString(),
                        salt,
                        passwordHash,
                    }

                    set((state) => ({
                        users: [...state.users, newUser],
                        currentUserId: newUser.id,
                        status: "success",
                        error: null,
                    }))
                } catch {
                    set({
                        status: "error",
                        error: "Impossible de créer le compte.",
                    })
                }
            },

            login: async (payload) => {
                set({ status: "loading", error: null })
                try {
                    const email = normalizeEmail(payload.email)
                    const user = get().users.find((u) => u.email === email)
                    if (!user) {
                        set({
                            status: "error",
                            error: "Identifiants incorrects.",
                        })
                        return
                    }

                    const isValid = await verifyPassword(
                        payload.password,
                        user.salt,
                        user.passwordHash,
                    )
                    if (!isValid) {
                        set({
                            status: "error",
                            error: "Identifiants incorrects.",
                        })
                        return
                    }

                    set({
                        currentUserId: user.id,
                        status: "success",
                        error: null,
                    })
                } catch {
                    set({
                        status: "error",
                        error: "Erreur lors de la connexion.",
                    })
                }
            },

            logout: () => {
                set({
                    currentUserId: null,
                    status: "idle",
                    error: null,
                })
            },

            deleteCurrentAccount: () => {
                const targetId = get().currentUserId
                if (!targetId) {
                    return null
                }
                set((state) => ({
                    users: state.users.filter((user) => user.id !== targetId),
                    currentUserId: null,
                    status: "idle",
                    error: null,
                }))
                return targetId
            },
        }),
        {
            name: "cooknote-auth",
            storage: createJSONStorage(() => zustandMmkvStorage),
            partialize: (state) => ({
                users: state.users,
                currentUserId: state.currentUserId,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true)
            },
        },
    ),
)

export function useCurrentUser(): User | null {
    const currentUserId = useAuthStore((s) => s.currentUserId)
    const users = useAuthStore((s) => s.users)

    if (!currentUserId) {
        return null
    }

    const found = users.find((u) => u.id === currentUserId)
    if (!found) {
        return null
    }

    return {
        id: found.id,
        name: found.name,
        email: found.email,
        createdAt: found.createdAt,
    }
}
