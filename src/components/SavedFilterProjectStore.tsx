import React, { createContext, useCallback, useContext, useMemo, useState, useEffect } from 'react'

const SAVED_FILTER_PROJECTS_KEY = 'vollna_saved_filter_projects'

interface SavedFilterProjectsValue {
    getSavedProjectsForFilter: (filterId: string) => string[]
    isProjectSavedInFilter: (filterId: string, projectId: string) => boolean
    saveProjectToFilter: (filterId: string, projectId: string) => void
    removeProjectFromFilter: (filterId: string, projectId: string) => void
    toggleProjectInFilter: (filterId: string, projectId: string) => void
    deleteAllProjectsForFilter: (filterId: string) => void
    isLoading: boolean
    error: string | null
}

const noop = () => {}

const SavedFilterProjectsContext = createContext<SavedFilterProjectsValue>({
    getSavedProjectsForFilter: () => [],
    isProjectSavedInFilter: () => false,
    saveProjectToFilter: noop,
    removeProjectFromFilter: noop,
    toggleProjectInFilter: noop,
    deleteAllProjectsForFilter: noop,
    isLoading: false,
    error: null,
})

export const useSavedFilterProjectStore = () => useContext(SavedFilterProjectsContext)

function loadSavedFilterProjectsFromStorage(): Record<string, string[]> {
    try {
        const stored = localStorage.getItem(SAVED_FILTER_PROJECTS_KEY)
        if (stored) {
            const parsed = JSON.parse(stored)
            if (typeof parsed === 'object' && parsed !== null) {
                return parsed as Record<string, string[]>
            }
        }
    } catch (e) {
        console.error('Failed to load saved filter projects from localStorage:', e)
    }
    return {}
}

function saveSavedFilterProjectsToStorage(data: Record<string, string[]>) {
    try {
        localStorage.setItem(SAVED_FILTER_PROJECTS_KEY, JSON.stringify(data))
    } catch (e) {
        console.error('Failed to save filter projects to localStorage:', e)
    }
}

export function SavedFilterProjectsProvider({ children }: { children: React.ReactNode }) {
    const [savedFilterProjects, setSavedFilterProjects] = useState<Record<string, string[]>>(() => 
        loadSavedFilterProjectsFromStorage()
    )
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        console.log('[SavedFilterStore] State changed, saving to localStorage:', savedFilterProjects)
        saveSavedFilterProjectsToStorage(savedFilterProjects)
    }, [savedFilterProjects])

    useEffect(() => {
        function handleStorageChange(e: StorageEvent) {
            if (e.key === SAVED_FILTER_PROJECTS_KEY && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue)
                    if (typeof parsed === 'object' && parsed !== null) {
                        setSavedFilterProjects(parsed as Record<string, string[]>)
                    }
                } catch (err) {
                    console.error('Failed to parse storage event:', err)
                }
            }
        }

        window.addEventListener('storage', handleStorageChange)
        return () => window.removeEventListener('storage', handleStorageChange)
    }, [])

    const getSavedProjectsForFilter = useCallback(
        (filterId: string): string[] => {
            return savedFilterProjects[filterId] || []
        },
        [savedFilterProjects]
    )

    const isProjectSavedInFilter = useCallback(
        (filterId: string, projectId: string): boolean => {
            const projects = savedFilterProjects[filterId] || []
            return projects.includes(projectId)
        },
        [savedFilterProjects]
    )

    const saveProjectToFilter = useCallback((filterId: string, projectId: string) => {
        console.log('[SaveDebug Store] saveProjectToFilter called:', { filterId, projectId })
        setSavedFilterProjects((prev) => {
            const currentProjects = prev[filterId] || []
            if (currentProjects.includes(projectId)) {
                console.log('[SaveDebug Store] Already saved, skipping:', { filterId, projectId })
                return prev
            }
            const next = {
                ...prev,
                [filterId]: [...currentProjects, projectId],
            }
            console.log('[SaveDebug Store] New state:', next)
            return next
        })
    }, [])

    const removeProjectFromFilter = useCallback((filterId: string, projectId: string) => {
        setSavedFilterProjects((prev) => {
            const currentProjects = prev[filterId] || []
            if (!currentProjects.includes(projectId)) {
                return prev
            }
            return {
                ...prev,
                [filterId]: currentProjects.filter((id) => id !== projectId),
            }
        })
    }, [])

    const toggleProjectInFilter = useCallback((filterId: string, projectId: string) => {
        setSavedFilterProjects((prev) => {
            const currentProjects = prev[filterId] || []
            if (currentProjects.includes(projectId)) {
                return {
                    ...prev,
                    [filterId]: currentProjects.filter((id) => id !== projectId),
                }
            } else {
                return {
                    ...prev,
                    [filterId]: [...currentProjects, projectId],
                }
            }
        })
    }, [])

    const deleteAllProjectsForFilter = useCallback((filterId: string) => {
        setSavedFilterProjects((prev) => {
            const next = { ...prev }
            delete next[filterId]
            return next
        })
    }, [])

    const value = useMemo<SavedFilterProjectsValue>(
        () => ({
            getSavedProjectsForFilter,
            isProjectSavedInFilter,
            saveProjectToFilter,
            removeProjectFromFilter,
            toggleProjectInFilter,
            deleteAllProjectsForFilter,
            isLoading,
            error,
        }),
        [getSavedProjectsForFilter, isProjectSavedInFilter, saveProjectToFilter, removeProjectFromFilter, toggleProjectInFilter, deleteAllProjectsForFilter, isLoading, error]
    )

    return (
        <SavedFilterProjectsContext.Provider value={value}>
            {children}
        </SavedFilterProjectsContext.Provider>
    )
}
