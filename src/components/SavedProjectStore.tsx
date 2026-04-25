import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

// ---------------------------------------------------------------------------
// Saved Projects "database" — tiny in-memory store that keeps track of which
// job rows the user has bookmarked via the "Save job" action in the dashboard
// row dropdown. The full job records live in the shared jobs database
// (exported from JobTasksTable); this store only stores the ids so a saved
// job is always in sync with its canonical record.
// ---------------------------------------------------------------------------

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

export function SavedProjectStoreProvider({ children }: { children: React.ReactNode }) {
    const [savedSet, setSavedSet] = useState<Set<string>>(() => new Set())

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
