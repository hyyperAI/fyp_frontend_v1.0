import React, { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react'

const SAVED_PROJECTS_KEY = 'vollna_saved_projects'

interface SavedProjectStoreValue {
    savedIds: string[]
    isSaved: (id: string) => boolean
    saveJob: (id: string) => void
    unsaveJob: (id: string) => void
    toggleSaved: (id: string) => void
}

const noop = () => {}

const SavedProjectStoreContext = createContext<SavedProjectStoreValue>({
    savedIds: [],
    isSaved: () => false,
    saveJob: noop,
    unsaveJob: noop,
    toggleSaved: noop,
})

export const useSavedProjectStore = () => useContext(SavedProjectStoreContext)

function loadSavedFromStorage(): Set<string> {
    try {
        const stored = localStorage.getItem(SAVED_PROJECTS_KEY)
        if (stored) {
            const parsed = JSON.parse(stored)
            if (Array.isArray(parsed)) {
                return new Set(parsed)
            }
        }
    } catch (e) {
        console.error('Failed to load saved projects from localStorage:', e)
    }
    return new Set()
}

function saveSavedToStorage(ids: string[]) {
    try {
        localStorage.setItem(SAVED_PROJECTS_KEY, JSON.stringify(ids))
    } catch (e) {
        console.error('Failed to save projects to localStorage:', e)
    }
}

export function SavedProjectStoreProvider({ children }: { children: React.ReactNode }) {
    const [savedSet, setSavedSet] = useState<Set<string>>(() => loadSavedFromStorage())

    useEffect(() => {
        saveSavedToStorage(Array.from(savedSet))
    }, [savedSet])

    const isSaved = useCallback(
        (id: string) => savedSet.has(id),
        [savedSet]
    )

    const saveJob = useCallback((id: string) => {
        setSavedSet((prev) => {
            if (prev.has(id)) return prev
            const next = new Set(prev)
            next.add(id)
            return next
        })
    }, [])

    const unsaveJob = useCallback((id: string) => {
        setSavedSet((prev) => {
            if (!prev.has(id)) return prev
            const next = new Set(prev)
            next.delete(id)
            return next
        })
    }, [])

    const toggleSaved = useCallback((id: string) => {
        setSavedSet((prev) => {
            const next = new Set(prev)
            if (next.has(id)) {
                next.delete(id)
            } else {
                next.add(id)
            }
            return next
        })
    }, [])

    const savedIds = useMemo(() => Array.from(savedSet), [savedSet])

    const value = useMemo<SavedProjectStoreValue>(
        () => ({ savedIds, isSaved, saveJob, unsaveJob, toggleSaved }),
        [savedIds, isSaved, saveJob, unsaveJob, toggleSaved]
    )

    return (
        <SavedProjectStoreContext.Provider value={value}>
            {children}
        </SavedProjectStoreContext.Provider>
    )
}
