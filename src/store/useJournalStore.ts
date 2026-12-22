import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"
import { useShallow } from "zustand/react/shallow"
import { zustandMmkvStorage } from "@/store/storage"
import type { JournalEntry } from "@/types/journal.types"

type JournalState = {
    entriesByUser: Record<string, JournalEntry[]>
    _hasHydrated: boolean
    addEntry: (userId: string, input: Omit<JournalEntry, "id">) => JournalEntry
    deleteEntry: (userId: string, entryId: string) => void
    clearUserData: (userId: string) => void
    setHasHydrated: (value: boolean) => void
}

const EMPTY_ENTRIES: JournalEntry[] = []

function generateEntryId(): string {
    return `journal-${Date.now()}-${Math.floor(Math.random() * 100000)}`
}

export const useJournalStore = create<JournalState>()(
    persist(
        (set) => ({
            entriesByUser: {},
            _hasHydrated: false,

            setHasHydrated: (value) => {
                set({ _hasHydrated: value })
            },

            addEntry: (userId, input) => {
                const entry: JournalEntry = {
                    ...input,
                    id: generateEntryId(),
                }
                set((state) => {
                    const existing = state.entriesByUser[userId] ?? []
                    return {
                        entriesByUser: {
                            ...state.entriesByUser,
                            [userId]: [entry, ...existing],
                        },
                    }
                })
                return entry
            },

            deleteEntry: (userId, entryId) => {
                set((state) => {
                    const existing = state.entriesByUser[userId] ?? []
                    return {
                        entriesByUser: {
                            ...state.entriesByUser,
                            [userId]: existing.filter((entry) => entry.id !== entryId),
                        },
                    }
                })
            },

            clearUserData: (userId) => {
                set((state) => {
                    const next = { ...state.entriesByUser }
                    delete next[userId]
                    return { entriesByUser: next }
                })
            },
        }),
        {
            name: "cooknote-journal-store",
            storage: createJSONStorage(() => zustandMmkvStorage),
            partialize: (state) => ({
                entriesByUser: state.entriesByUser,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true)
            },
        },
    ),
)

export function useUserJournalEntries(userId: string | null): JournalEntry[] {
    return useJournalStore((state) => {
        if (!userId) {
            return EMPTY_ENTRIES
        }
        return state.entriesByUser[userId] ?? EMPTY_ENTRIES
    })
}

export function useJournalStats(userId: string | null): {
    count: number
    averageRating: number
} {
    return useJournalStore(
        useShallow((state) => {
            if (!userId) {
                return { count: 0, averageRating: 0 }
            }
            const entries = state.entriesByUser[userId] ?? EMPTY_ENTRIES
            if (entries.length === 0) {
                return { count: 0, averageRating: 0 }
            }
            const sum = entries.reduce((acc, entry) => acc + entry.rating, 0)
            const averageRating = Math.round((sum / entries.length) * 10) / 10
            return { count: entries.length, averageRating }
        }),
    )
}
