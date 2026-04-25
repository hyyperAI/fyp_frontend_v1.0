import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import {
    type UpworkConnection,
    type WorkspaceAccess,
    initialConnection,
    mockConnectedConnection,
} from './settings/upwork/data.ts'

// Shared Upwork connection state. Lifting this out of the Settings page
// means the New Proposal Template dropdown can render the connected
// profile(s) — and vice-versa, whenever the user connects from either
// entry-point the other view stays in sync.
//
// We also persist the connection to localStorage and listen for storage
// events so that connecting in one tab (e.g. Settings opened from the
// New Proposal Template editor) updates the dropdown in the original tab.
const STORAGE_KEY = 'vollna.upwork.connection.v1'

const readFromStorage = (): UpworkConnection => {
    if (typeof window === 'undefined') return initialConnection
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return initialConnection
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === 'object' && 'connected' in parsed) {
            return parsed as UpworkConnection
        }
    } catch {
        /* ignore parse errors */
    }
    return initialConnection
}

const writeToStorage = (connection: UpworkConnection) => {
    if (typeof window === 'undefined') return
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(connection))
    } catch {
        /* ignore quota errors */
    }
}

interface UpworkStoreValue {
    connection: UpworkConnection
    isSyncing: boolean
    connect: () => Promise<void>
    resync: () => void
    disconnect: () => void
    updateWorkspaceAccess: (freelancerId: string, access: WorkspaceAccess) => void
    removeFreelancer: (freelancerId: string) => void
}

const noop = () => {}

const UpworkStoreContext = createContext<UpworkStoreValue>({
    connection: initialConnection,
    isSyncing: false,
    connect: async () => {},
    resync: noop,
    disconnect: noop,
    updateWorkspaceAccess: noop,
    removeFreelancer: noop,
})

export const useUpworkStore = () => useContext(UpworkStoreContext)

export function UpworkStoreProvider({ children }: { children: React.ReactNode }) {
    const [connection, setConnectionRaw] = useState<UpworkConnection>(readFromStorage)
    const [isSyncing, setIsSyncing] = useState(false)

    // Wrapper that mirrors every write to localStorage so another tab sees it.
    const setConnection = useCallback(
        (next: UpworkConnection | ((prev: UpworkConnection) => UpworkConnection)) => {
            setConnectionRaw((prev) => {
                const resolved = typeof next === 'function' ? (next as (p: UpworkConnection) => UpworkConnection)(prev) : next
                writeToStorage(resolved)
                return resolved
            })
        },
        [],
    )

    // Cross-tab sync — if the other tab (e.g. Settings) updates the
    // connection, mirror it into our in-memory state without re-writing.
    useEffect(() => {
        if (typeof window === 'undefined') return
        const handleStorage = (event: StorageEvent) => {
            if (event.key !== STORAGE_KEY) return
            setConnectionRaw(readFromStorage())
        }
        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])

    const connect = useCallback(() => {
        setIsSyncing(true)
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                setConnection(mockConnectedConnection)
                setIsSyncing(false)
                resolve()
            }, 800)
        })
    }, [setConnection])

    const resync = useCallback(() => {
        setConnection((prev) => {
            if (!prev.profile) return prev
            return {
                ...prev,
                profile: { ...prev.profile, lastSyncedAt: 'just now' },
            }
        })
        setIsSyncing(true)
        setTimeout(() => setIsSyncing(false), 600)
    }, [setConnection])

    const disconnect = useCallback(() => {
        setConnection(initialConnection)
    }, [setConnection])

    const updateWorkspaceAccess = useCallback(
        (freelancerId: string, access: WorkspaceAccess) => {
            setConnection((prev) => ({
                ...prev,
                syncedFreelancers: prev.syncedFreelancers.map((f) =>
                    f.id === freelancerId ? { ...f, workspaceAccess: access } : f,
                ),
            }))
        },
        [setConnection],
    )

    const removeFreelancer = useCallback((freelancerId: string) => {
        setConnection((prev) => ({
            ...prev,
            syncedFreelancers: prev.syncedFreelancers.filter(
                (f) => f.id !== freelancerId,
            ),
        }))
    }, [setConnection])

    return (
        <UpworkStoreContext.Provider
            value={{
                connection,
                isSyncing,
                connect,
                resync,
                disconnect,
                updateWorkspaceAccess,
                removeFreelancer,
            }}
        >
            {children}
        </UpworkStoreContext.Provider>
    )
}
