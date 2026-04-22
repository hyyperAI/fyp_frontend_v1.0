import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'

// ---------------------------------------------------------------------------
// NotificationStore — holds the list of email notifications the user has
// saved from /setup/email. The Notifications landing page reads this list to
// decide whether to show the onboarding hero ("Real-time job alerts") or the
// saved-notifications management view (success banner + table).
// ---------------------------------------------------------------------------

export type NotificationChannel = 'email'

export interface SavedNotification {
    id: string
    channel: NotificationChannel
    name: string
    email: string
    enabledFilterIds: string[]
    frequency: string // frequency value, e.g. '10m' / '1h' / '1d'
    frequencyLabel: string // human readable label for the table
    detailLevel: 'short' | 'detailed'
    sendFullDescription: boolean
    quietHours: { start: string; end: string } | null
    enabled: boolean
    createdAt: number
    lastNotificationAt: number | null
}

interface NotificationStoreValue {
    notifications: SavedNotification[]
    addNotification: (
        input: Omit<SavedNotification, 'id' | 'enabled' | 'createdAt' | 'lastNotificationAt'>
    ) => SavedNotification
    updateNotification: (id: string, patch: Partial<SavedNotification>) => void
    deleteNotification: (id: string) => void
    toggleEnabled: (id: string) => void
}

const noop = () => {}

const NotificationStoreContext = createContext<NotificationStoreValue>({
    notifications: [],
    addNotification: () => ({
        id: '',
        channel: 'email',
        name: '',
        email: '',
        enabledFilterIds: [],
        frequency: '',
        frequencyLabel: '',
        detailLevel: 'detailed',
        sendFullDescription: false,
        quietHours: null,
        enabled: true,
        createdAt: 0,
        lastNotificationAt: null,
    }),
    updateNotification: noop,
    deleteNotification: noop,
    toggleEnabled: noop,
})

export const useNotificationStore = () => useContext(NotificationStoreContext)

export function NotificationStoreProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<SavedNotification[]>([])

    const addNotification = useCallback<NotificationStoreValue['addNotification']>(
        (input) => {
            const record: SavedNotification = {
                ...input,
                id: `notif-${Date.now()}`,
                enabled: true,
                createdAt: Date.now(),
                // Simulate that notifications go out roughly an hour after creation
                // so the table's "Last notification" column has something to show.
                lastNotificationAt: Date.now() - 60 * 60 * 1000,
            }
            setNotifications((prev) => [record, ...prev])
            return record
        },
        []
    )

    const updateNotification = useCallback(
        (id: string, patch: Partial<SavedNotification>) => {
            setNotifications((prev) =>
                prev.map((n) => (n.id === id ? { ...n, ...patch } : n))
            )
        },
        []
    )

    const deleteNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, [])

    const toggleEnabled = useCallback((id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, enabled: !n.enabled } : n))
        )
    }, [])

    const value = useMemo<NotificationStoreValue>(
        () => ({
            notifications,
            addNotification,
            updateNotification,
            deleteNotification,
            toggleEnabled,
        }),
        [notifications, addNotification, updateNotification, deleteNotification, toggleEnabled]
    )

    return (
        <NotificationStoreContext.Provider value={value}>
            {children}
        </NotificationStoreContext.Provider>
    )
}
