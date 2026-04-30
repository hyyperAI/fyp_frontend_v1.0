import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import {
    SiDiscord,
    SiTelegram,
} from 'react-icons/si'
import { BiLogoGmail } from 'react-icons/bi'
import {
    Webhook,
    Lightbulb,
    CheckCircle2,
    Plus,
    MoreHorizontal,
    Pencil,
    Trash2,
} from 'lucide-react'
import Toggle from './Toggle.tsx'
import {
    useNotificationStore,
    type SavedNotification,
} from './NotificationStore.tsx'
import { useFilterStore } from './FilterStore.tsx'
import { API_HEADERS } from '../config/api.ts'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ActionVariant = 'primary' | 'secondary'

interface IntegrationCardProps {
    icon: React.ReactNode
    iconBg?: string
    name: string
    description: string
    actionLabel: string
    actionVariant?: ActionVariant
    isTrialPreview?: boolean
    onAction?: () => void
}

// ---------------------------------------------------------------------------
// Reusable card — defined ONCE and called for every integration below.
// ---------------------------------------------------------------------------

function IntegrationCard({
    icon,
    iconBg = '#F8FAFC',
    name,
    description,
    actionLabel,
    actionVariant = 'secondary',
    isTrialPreview = false,
    onAction,
}: IntegrationCardProps) {
    const buttonClass =
        actionVariant === 'primary'
            ? 'px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors whitespace-nowrap'
            : 'px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 transition-colors whitespace-nowrap'

    return (
        <div className="group relative flex flex-col p-4 bg-white border border-gray-200 rounded-xl hover:border-gray-300 hover:shadow-sm transition-all duration-150 min-h-[150px]">
            {/* Top row: icon + action button */}
            <div className="flex items-start justify-between mb-4">
                <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: iconBg }}
                >
                    {icon}
                </div>
                <button type="button" className={buttonClass} onClick={onAction}>
                    {actionLabel}
                </button>
            </div>

            {/* Title + trial preview badge */}
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <h3 className="text-base font-semibold text-gray-900">{name}</h3>
                {isTrialPreview && (
                    <span className="px-1.5 py-0.5 text-[11px] font-medium text-orange-700 bg-orange-100 rounded border border-orange-200">
                        Trial preview
                    </span>
                )}
            </div>

            {/* Description */}
            <p className="text-sm text-gray-500 leading-snug">{description}</p>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Centered speech-bubble illustration
// ---------------------------------------------------------------------------

function SpeechBubbleIllustration() {
    return (
        <div className="flex items-center justify-center w-20 h-20 rounded-full">
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="72"
                height="72"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#3B82F6"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                <circle cx="8" cy="10" r="0.8" fill="#3B82F6" />
                <circle cx="12" cy="10" r="0.8" fill="#3B82F6" />
                <circle cx="16" cy="10" r="0.8" fill="#3B82F6" />
            </svg>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Integration data — single source of truth driving the .map() below.
// ---------------------------------------------------------------------------

interface Integration {
    id: string
    icon: React.ReactNode
    iconBg: string
    name: string
    description: string
    actionLabel: string
    actionVariant?: ActionVariant
    isTrialPreview?: boolean
    route?: string
    externalUrl?: string
}

const integrations: Integration[] = [
    {
        id: 'email',
        icon: <BiLogoGmail size={22} color="#EA4335" />,
        iconBg: '#FFFFFF',
        name: 'Email',
        description: 'Send new job posts to email inbox.',
        actionLabel: 'Setup',
        route: '/setup/email',
    },
    {
        id: 'discord',
        icon: <SiDiscord size={22} color="#5865F2" />,
        iconBg: '#EEF2FF',
        name: 'Discord',
        description: 'Send new job posts to Discord channels.',
        actionLabel: 'Setup',
        route: '/setup/discord',
    },
    {
        id: 'telegram',
        icon: <SiTelegram size={22} color="#229ED9" />,
        iconBg: '#E0F2FE',
        name: 'Telegram',
        description:
            'Send new job posts to Telegram chats, groups or channels.',
        actionLabel: 'Setup',
        externalUrl: `https://t.me/leadforgesbot?start=${API_HEADERS['X-User-ID']}`,
    },
    {
        id: 'webhook',
        icon: <Webhook size={22} color="#6B7280" />,
        iconBg: '#F3F4F6',
        name: 'Webhook',
        description: 'Sends a webhook when new job posts are available.',
        actionLabel: 'Setup',
        isTrialPreview: true,
    },
]

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatTimeAgo(ms: number | null): string {
    if (!ms) return '—'
    const diff = Date.now() - ms
    const hour = 60 * 60 * 1000
    const min = 60 * 1000
    if (diff < min) return 'Just now'
    if (diff < hour) {
        const mins = Math.round(diff / min)
        return `${mins} minute${mins === 1 ? '' : 's'} ago`
    }
    if (diff < 24 * hour) {
        const hrs = Math.round(diff / hour)
        return hrs === 1 ? '1 hour' : `${hrs} hours ago`
    }
    const days = Math.round(diff / (24 * hour))
    return `${days} day${days === 1 ? '' : 's'} ago`
}

// ---------------------------------------------------------------------------
// Success banner shown right after saving / updating a notification.
// ---------------------------------------------------------------------------

interface SuccessBannerProps {
    variant: 'created' | 'updated'
}

function SuccessBanner({ variant }: SuccessBannerProps) {
    const message =
        variant === 'updated'
            ? 'Notification has been updated. Changes are live now'
            : 'Notification has been created. You will receive a notification soon'
    return (
        <div className="mb-6">
            {/* Heading row: icon + title, 8px gap between icon & title */}
            <div
                className="flex items-center"
                style={{ gap: 8, color: '#8C9FA8' }}
            >
                <CheckCircle2 size={18} />
                <h2 className="text-base font-semibold">Success</h2>
            </div>
            {/* 8px gap between heading and bar, then the dark-green bar */}
            <div
                className="rounded-md px-4 py-2.5 text-sm font-medium text-white"
                style={{ marginTop: 8, backgroundColor: '#008236' }}
            >
                {message}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Filters pill — shows the count, and on hover a tooltip listing the names of
// every filter enabled for this notification. Names are resolved against the
// live FilterStore, so renames / deletions stay in sync.
// ---------------------------------------------------------------------------

interface FilterPillProps {
    enabledIds: string[]
    filterNames: Record<string, string>
}

function FilterPill({ enabledIds, filterNames }: FilterPillProps) {
    const [hovered, setHovered] = useState(false)
    const [coords, setCoords] = useState<{ top: number; left: number } | null>(
        null
    )
    const pillRef = useRef<HTMLSpanElement>(null)
    const count = enabledIds.length
    const names = enabledIds
        .map((id) => filterNames[id])
        .filter((n): n is string => Boolean(n))

    const openTooltip = () => {
        if (count === 0) return
        const rect = pillRef.current?.getBoundingClientRect()
        if (!rect) return
        setCoords({ top: rect.bottom + 6, left: rect.left })
        setHovered(true)
    }

    // Close on scroll/resize so the tooltip never detaches from its trigger.
    useEffect(() => {
        if (!hovered) return
        const close = () => setHovered(false)
        window.addEventListener('scroll', close, true)
        window.addEventListener('resize', close)
        return () => {
            window.removeEventListener('scroll', close, true)
            window.removeEventListener('resize', close)
        }
    }, [hovered])

    return (
        <div
            className="relative inline-block"
            onMouseEnter={openTooltip}
            onMouseLeave={() => setHovered(false)}
        >
            <span
                ref={pillRef}
                className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${
                    count > 0
                        ? 'text-blue-700 bg-blue-50 border-blue-100 cursor-default'
                        : 'text-gray-500 bg-gray-50 border-gray-200'
                }`}
            >
                {count} {count === 1 ? 'filter' : 'filters'}
            </span>
            {hovered && count > 0 && coords &&
                createPortal(
                    <div
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: coords.left,
                            zIndex: 50,
                            minWidth: 160,
                        }}
                        className="bg-white text-gray-900 border border-gray-200 rounded-lg shadow-md py-2.5 px-3.5"
                        role="tooltip"
                    >
                        {/* Pointer arrow */}
                        <div
                            style={{
                                position: 'absolute',
                                top: -5,
                                left: 14,
                                width: 10,
                                height: 10,
                                background: '#fff',
                                borderLeft: '1px solid #e5e7eb',
                                borderTop: '1px solid #e5e7eb',
                                transform: 'rotate(45deg)',
                            }}
                        />
                        <div className="text-sm font-semibold text-gray-900 mb-1">
                            Filters applied:
                        </div>
                        <ul
                            className="space-y-0.5"
                            style={{
                                listStyleType: 'disc',
                                paddingLeft: 18,
                                margin: 0,
                            }}
                        >
                            {names.map((name) => (
                                <li
                                    key={name}
                                    className="text-sm text-gray-700 whitespace-nowrap"
                                >
                                    {name}
                                </li>
                            ))}
                        </ul>
                    </div>,
                    document.body
                )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Row action menu (three-dot)
// ---------------------------------------------------------------------------

interface RowMenuProps {
    onRename: () => void
    onEdit: () => void
    onDelete: () => void
}

function RowMenu({ onRename, onEdit, onDelete }: RowMenuProps) {
    const [open, setOpen] = useState(false)
    // The menu is rendered through a portal so it escapes the table's
    // overflow: hidden and always floats above every other row/element.
    const [coords, setCoords] = useState<{ top: number; left: number } | null>(
        null
    )
    const triggerRef = useRef<HTMLButtonElement>(null)
    const menuRef = useRef<HTMLDivElement>(null)

    const MENU_WIDTH = 208 // 13rem — matches the dropdown's style width

    const openMenu = () => {
        const rect = triggerRef.current?.getBoundingClientRect()
        if (!rect) return
        // Right-align the menu to the trigger so it never runs off-screen.
        setCoords({
            top: rect.bottom + 6,
            left: Math.max(8, rect.right - MENU_WIDTH),
        })
        setOpen(true)
    }

    useEffect(() => {
        if (!open) return
        const close = (e: MouseEvent) => {
            if (
                !triggerRef.current?.contains(e.target as Node) &&
                !menuRef.current?.contains(e.target as Node)
            ) {
                setOpen(false)
            }
        }
        const onScroll = () => setOpen(false)
        document.addEventListener('mousedown', close)
        window.addEventListener('scroll', onScroll, true)
        window.addEventListener('resize', onScroll)
        return () => {
            document.removeEventListener('mousedown', close)
            window.removeEventListener('scroll', onScroll, true)
            window.removeEventListener('resize', onScroll)
        }
    }, [open])

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={() => (open ? setOpen(false) : openMenu())}
                className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                aria-label="Row actions"
            >
                <MoreHorizontal size={18} />
            </button>
            {open && coords &&
                createPortal(
                    <div
                        ref={menuRef}
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: coords.left,
                            width: MENU_WIDTH,
                            zIndex: 50,
                        }}
                        className="bg-white border border-gray-200 rounded-md shadow-lg py-1"
                    >
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false)
                                onRename()
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <Pencil size={14} className="text-gray-500" />
                            Rename
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false)
                                onEdit()
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            <Pencil size={14} className="text-gray-500" />
                            Edit
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setOpen(false)
                                onDelete()
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                        >
                            <Trash2 size={14} />
                            Delete notification
                        </button>
                    </div>,
                    document.body
                )}
        </>
    )
}

// ---------------------------------------------------------------------------
// Notifications table
// ---------------------------------------------------------------------------

interface NotificationsTableProps {
    notifications: SavedNotification[]
    filterNames: Record<string, string>
    onToggle: (id: string) => void
    onEdit: (notif: SavedNotification) => void
    onDelete: (id: string) => void
    onRename: (id: string, name: string) => void
}

function NotificationsTable({
    notifications,
    filterNames,
    onToggle,
    onEdit,
    onDelete,
    onRename,
}: NotificationsTableProps) {
    const [renamingId, setRenamingId] = useState<string | null>(null)
    const [renameDraft, setRenameDraft] = useState('')
    const renameInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (renamingId && renameInputRef.current) {
            renameInputRef.current.focus()
            renameInputRef.current.select()
        }
    }, [renamingId])

    const startRename = (id: string, currentName: string) => {
        setRenameDraft(currentName)
        setRenamingId(id)
    }

    const commitRename = () => {
        if (renamingId) {
            const trimmed = renameDraft.trim()
            if (trimmed) onRename(renamingId, trimmed)
        }
        setRenamingId(null)
        setRenameDraft('')
    }

    const cancelRename = () => {
        setRenamingId(null)
        setRenameDraft('')
    }

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
            {/* Header row — separated from body with a full-width divider */}
            <div
                className="grid items-center px-4 py-3 bg-gray-50 border-b border-gray-200"
                style={{
                    gridTemplateColumns:
                        '2fr 1fr 1.2fr 1.2fr 0.8fr 56px',
                    columnGap: 16,
                }}
            >
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Name
                </div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Filters
                </div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Frequency
                </div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Last notification
                </div>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Status
                </div>
                <div />
            </div>

            {/* Body rows — white fill */}
            <div className="divide-y divide-gray-100">
                {notifications.map((n) => (
                    <div
                        key={n.id}
                        className="grid items-center px-4 py-3.5 bg-white hover:bg-gray-50/50 transition-colors"
                        style={{
                            gridTemplateColumns:
                                '2fr 1fr 1.2fr 1.2fr 0.8fr 56px',
                            columnGap: 16,
                        }}
                    >
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                                <BiLogoGmail size={16} color="#EA4335" />
                            </div>
                            <div className="min-w-0 flex-1">
                                {renamingId === n.id ? (
                                    <input
                                        ref={renameInputRef}
                                        type="text"
                                        value={renameDraft}
                                        onChange={(e) => setRenameDraft(e.target.value)}
                                        onBlur={commitRename}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault()
                                                commitRename()
                                            } else if (e.key === 'Escape') {
                                                e.preventDefault()
                                                cancelRename()
                                            }
                                        }}
                                        className="text-sm font-medium text-gray-900 bg-white border border-blue-400 rounded px-2 py-1 w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                ) : (
                                    <div className="text-sm font-medium text-gray-900 truncate">
                                        {n.name}
                                    </div>
                                )}
                                <div className="text-xs text-gray-500 truncate">
                                    {n.email}
                                </div>
                            </div>
                        </div>

                        <div>
                            <FilterPill
                                enabledIds={n.enabledFilterIds}
                                filterNames={filterNames}
                            />
                        </div>

                        <div className="text-sm text-gray-700">
                            {n.frequencyLabel}
                        </div>

                        <div className="text-sm text-gray-700">
                            {formatTimeAgo(n.lastNotificationAt)}
                        </div>

                        <div>
                            <Toggle
                                enabled={n.enabled}
                                onChange={() => onToggle(n.id)}
                                size="md"
                            />
                        </div>

                        <div className="flex justify-end">
                            <RowMenu
                                onRename={() => startRename(n.id, n.name)}
                                onEdit={() => onEdit(n)}
                                onDelete={() => onDelete(n.id)}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function NotificationsPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { notifications, toggleEnabled, deleteNotification, updateNotification } =
        useNotificationStore()
    const { filters } = useFilterStore()

    // id → name map used by the filters-column tooltip so hovering a row pill
    // reveals the exact filters this notification is subscribed to.
    const filterNames = useMemo(() => {
        const map: Record<string, string> = {}
        for (const f of filters) map[f.id] = f.name
        return map
    }, [filters])

    const hasNotifications = notifications.length > 0

    // The success banner is shown only once, right after a save / update. We
    // read the flag out of location state and then clear it so refreshes or
    // later navigations don't re-show it.
    const [successVariant, setSuccessVariant] = useState<
        'created' | 'updated' | null
    >(null)
    useEffect(() => {
        const state = location.state as {
            justSaved?: boolean
            justUpdated?: boolean
        } | null
        if (state?.justUpdated) {
            setSuccessVariant('updated')
            window.history.replaceState({}, '')
        } else if (state?.justSaved) {
            setSuccessVariant('created')
            // Clear the flag from history state so a refresh won't retrigger.
            window.history.replaceState({}, '')
        }
    }, [location.state])

    return (
        <main className="flex-1 bg-gray-50">
            <div className="w-full mx-auto px-6 lg:px-10 py-10">
                {/* Hero is hidden as soon as the user has at least one saved
                    notification — matches the post-save layout spec. */}
                {!hasNotifications && (
                    <section className="flex flex-col items-center text-center mb-12">
                        <SpeechBubbleIllustration />
                        <h1 className="mt-4 text-3xl font-bold text-gray-900">
                            Real-time job alerts
                        </h1>
                        <p className="mt-3 max-w-xl text-base text-gray-600 leading-relaxed">
                            Receive instant notifications to Telegram,
                            Discord, or Webhooks, so you see
                            opportunities the moment they appear.
                        </p>
                        <div className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-50 border border-blue-100">
                            <Lightbulb
                                size={16}
                                className="text-blue-500 shrink-0"
                            />
                            <span className="text-sm text-blue-700">
                                Clients usually review early applications first
                                — don't miss the window.
                            </span>
                        </div>
                    </section>
                )}

                {/* Saved notifications view */}
                {hasNotifications && (
                    <section className="mb-10">
                        {successVariant && (
                            <SuccessBanner variant={successVariant} />
                        )}

                        {/* Header with title + Add new */}
                        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
                            <h2 className="text-xl font-bold text-gray-900">
                                Notifications
                            </h2>
                            <button
                                type="button"
                                onClick={() => navigate('/setup/email')}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-100 rounded-md hover:bg-blue-100 hover:border-blue-200 transition-colors"
                            >
                                <Plus size={14} />
                                Add new
                            </button>
                        </div>

                        <NotificationsTable
                            notifications={notifications}
                            filterNames={filterNames}
                            onToggle={toggleEnabled}
                            onEdit={(notif) =>
                                navigate('/setup/email', {
                                    state: { editing: notif },
                                })
                            }
                            onDelete={deleteNotification}
                            onRename={(id, name) =>
                                updateNotification(id, { name })
                            }
                        />

                        {/* Helper text — gives context when the user has no
                            filters hooked up yet. */}
                        {filters.length === 0 && (
                            <p className="mt-3 text-xs text-gray-500">
                                You don't have any job filters yet. Create one
                                on the{' '}
                                <button
                                    type="button"
                                    onClick={() => navigate('/filters')}
                                    className="text-blue-600 underline hover:text-blue-700"
                                >
                                    Job Filters page
                                </button>{' '}
                                so new postings can be matched and emailed to
                                you.
                            </p>
                        )}
                    </section>
                )}

                {/* Setup integrations */}
                <section>
                    <div className="mb-5">
                        <h2 className="text-xl font-bold text-gray-900">
                            Setup notifications &amp; integrations
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Setup new notification or integration to start
                            receiving alerts and{' '}
                            <span className="text-blue-600 underline cursor-pointer hover:text-blue-700">
                                automate your workflows
                            </span>
                            .
                        </p>
                    </div>

                    {/* Single reusable card component, called for each entry */}
                    <div
                        className="grid gap-4"
                        style={{
                            gridTemplateColumns:
                                'repeat(auto-fill, minmax(280px, 1fr))',
                        }}
                    >
                        {integrations.map((integration) => (
                            <IntegrationCard
                                key={integration.id}
                                icon={integration.icon}
                                iconBg={integration.iconBg}
                                name={integration.name}
                                description={integration.description}
                                actionLabel={integration.actionLabel}
                                actionVariant={integration.actionVariant}
                                isTrialPreview={integration.isTrialPreview}
                                onAction={
                                    integration.externalUrl
                                        ? () => window.open(integration.externalUrl, '_blank')
                                        : integration.route
                                        ? () => navigate(integration.route!)
                                        : undefined
                                }
                            />
                        ))}
                    </div>
                </section>
            </div>
        </main>
    )
}

export default NotificationsPage
