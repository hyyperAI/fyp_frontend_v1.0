import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BiLogoGmail } from 'react-icons/bi'
import {
    Send,
    ChevronDown,
    FilterIcon,
    AlertCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import Toggle from './Toggle.tsx'
import { useFilterStore } from './FilterStore.tsx'
import {
    useNotificationStore,
    type SavedNotification,
} from './NotificationStore.tsx'

// ---------------------------------------------------------------------------
// Job Filters are sourced live from the FilterStore — these are the filters
// the user creates on the Job Filters page. Toggling a filter ON here means
// jobs matching that filter will be delivered to the configured email; if
// the user has not created any filters yet, an empty state is shown with a
// shortcut to the Job Filters page (no sample data is rendered).
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Reusable section card wrapper
// ---------------------------------------------------------------------------

interface SectionCardProps {
    title: React.ReactNode
    subtitle?: React.ReactNode
    required?: boolean
    children: React.ReactNode
}

function SectionCard({ title, subtitle, required, children }: SectionCardProps) {
    return (
        <section className="bg-white border border-gray-200 rounded-xl">
            <header className="px-6 pt-5 pb-4">
                <h2 className="text-base font-semibold text-gray-900 flex items-center gap-1">
                    {title}
                    {required && <span className="text-red-500">*</span>}
                </h2>
                {subtitle && (
                    <p className="mt-0.5 text-sm text-gray-500">{subtitle}</p>
                )}
            </header>
            <div className="px-6 pb-6">{children}</div>
        </section>
    )
}

// ---------------------------------------------------------------------------
// Reusable radio option
// ---------------------------------------------------------------------------

interface RadioOptionProps {
    name: string
    value: string
    checked: boolean
    onChange: (value: string) => void
    label: string
    description: string
    children?: React.ReactNode
}

function RadioOption({
    name,
    value,
    checked,
    onChange,
    label,
    description,
    children,
}: RadioOptionProps) {
    return (
        <label
            className={`flex gap-3 px-4 py-3.5 rounded-lg cursor-pointer transition-colors border ${
                checked
                    ? 'border-blue-200 bg-blue-50/40'
                    : 'border-transparent hover:bg-gray-50'
            }`}
        >
            <input
                type="radio"
                name={name}
                value={value}
                checked={checked}
                onChange={() => onChange(value)}
                className="mt-1 w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer shrink-0"
            />
            <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-900">{label}</div>
                <p className="mt-1 text-sm text-gray-500 leading-relaxed">
                    {description}
                </p>
                {checked && children && <div className="mt-3">{children}</div>}
            </div>
        </label>
    )
}

// ---------------------------------------------------------------------------
// Native dropdown styled to match the card design
// ---------------------------------------------------------------------------

interface SelectFieldProps {
    value: string
    onChange: (value: string) => void
    options: { value: string; label: string }[]
    id?: string
}

function SelectField({ value, onChange, options, id }: SelectFieldProps) {
    return (
        <div className="relative">
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full appearance-none px-3 py-2.5 pr-10 text-sm text-gray-900 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 cursor-pointer hover:border-gray-400 transition-colors"
            >
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>
            <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            />
        </div>
    )
}

// ---------------------------------------------------------------------------
// Email Setup Page
// ---------------------------------------------------------------------------

type NotificationDetail = 'short' | 'detailed'

const FREQUENCY_OPTIONS = [
    { value: '10m', label: 'Every 10 minutes' },
    { value: '30m', label: 'Every 30 minutes' },
    { value: '1h', label: 'Hourly' },
    { value: '4h', label: 'Every 4 hours' },
    { value: '1d', label: 'Daily' },
]

function EmailSetupPage() {
    const navigate = useNavigate()
    const location = useLocation()
    // The filter list is the live FilterStore — exactly the filters the user
    // has created on the Job Filters page. No sample data is injected.
    const { filters: sourceFilters } = useFilterStore()
    const { addNotification, updateNotification } = useNotificationStore()

    // When the user clicks "Edit" on a saved notification, /notifications
    // navigates here with the full record in location.state.editing. We treat
    // that as "edit mode" — the form is pre-populated and Save overrides the
    // existing row instead of creating a new one. Nothing is persisted unless
    // the user explicitly clicks Save.
    const editingNotification = (location.state as {
        editing?: SavedNotification
    } | null)?.editing ?? null
    const isEditing = !!editingNotification

    // Per-filter on/off state for this email integration. Toggling a filter
    // ON means jobs matching that filter get sent to the email address.
    // When editing, we seed from the notification's enabledFilterIds so the
    // existing selection is reflected in the toggles.
    const [enabledFilterIds, setEnabledFilterIds] = useState<Record<string, boolean>>(
        () => {
            if (!editingNotification) return {}
            const seed: Record<string, boolean> = {}
            for (const id of editingNotification.enabledFilterIds) {
                seed[id] = true
            }
            return seed
        }
    )

    // Initialise the toggle state when the list of available filters changes.
    // New filters appear here as soon as the user creates them upstream, and
    // deleted filters drop out automatically.
    useEffect(() => {
        setEnabledFilterIds((prev) => {
            const next: Record<string, boolean> = {}
            for (const f of sourceFilters) {
                next[f.id] = prev[f.id] ?? false
            }
            return next
        })
    }, [sourceFilters])

    const toggleFilter = (id: string) => {
        setEnabledFilterIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    // Email state. The notification title is fixed ("Notification to Email")
    // and rendered as read-only in the header — no inline editing.
    //
    // VERIFIED_EMAIL simulates the currently logged-in / already-verified email
    // for the session. In production this would come from the auth layer. If
    // the user types any email that differs from the verified one, we surface
    // an "Email verification required" warning with a link to open Gmail and
    // a "Resend verification email" action.
    const VERIFIED_EMAIL = 'rehansajid9d@gmail.com'
    const [email, setEmail] = useState(
        editingNotification?.email ?? VERIFIED_EMAIL
    )
    const title = editingNotification?.name ?? 'Notification to Email'

    const isEmailVerified =
        email.trim().toLowerCase() === VERIFIED_EMAIL.toLowerCase()

    const handleResendVerification = () => {
        toast.success(`Verification email sent to ${email}`)
    }

    // Notification type — seeded from the record when editing.
    const [detailLevel, setDetailLevel] = useState<NotificationDetail>(
        editingNotification?.detailLevel ?? 'detailed'
    )
    const [sendFullDescription, setSendFullDescription] = useState(
        editingNotification?.sendFullDescription ?? false
    )

    // Schedule & timing — seeded from the record when editing.
    const [frequency, setFrequency] = useState(
        editingNotification?.frequency ?? '10m'
    )
    const [quietHours, setQuietHours] = useState(
        !!editingNotification?.quietHours
    )
    const [quietStart, setQuietStart] = useState(
        editingNotification?.quietHours?.start ?? '22:00'
    )
    const [quietEnd, setQuietEnd] = useState(
        editingNotification?.quietHours?.end ?? '07:00'
    )

    const enabledCount = useMemo(
        () => Object.values(enabledFilterIds).filter(Boolean).length,
        [enabledFilterIds]
    )

    const handleCancel = () => {
        // Cancel never mutates the store — we just leave the page. If we got
        // here in edit mode the original notification remains untouched.
        navigate('/notifications')
    }

    const handleSave = () => {
        // Persist to the NotificationStore so the Notifications landing page
        // can render it in the saved-notifications table. In production this
        // would also PATCH /api/notifications/email.
        const enabledIds = Object.entries(enabledFilterIds)
            .filter(([, v]) => v)
            .map(([k]) => k)

        const frequencyOption = FREQUENCY_OPTIONS.find(
            (opt) => opt.value === frequency
        )

        const payload = {
            channel: 'email' as const,
            name: title,
            email,
            enabledFilterIds: enabledIds,
            frequency,
            frequencyLabel: frequencyOption?.label ?? frequency,
            detailLevel,
            sendFullDescription:
                detailLevel === 'detailed' ? sendFullDescription : false,
            quietHours: quietHours ? { start: quietStart, end: quietEnd } : null,
        }

        if (isEditing && editingNotification) {
            // Override the existing record in place — no duplicates.
            updateNotification(editingNotification.id, payload)
            navigate('/notifications', { state: { justUpdated: true } })
        } else {
            addNotification(payload)
            // Redirect back to /notifications with a flag the landing page
            // uses to render the green "Notification has been created" banner.
            navigate('/notifications', { state: { justSaved: true } })
        }
    }

    const handleSendTest = () => {
        toast.success(`Test notification sent to ${email}`)
    }

    return (
        <main className="flex-1 bg-gray-50">
            <div className="max-w-3xl mx-auto px-6 py-8 pb-32">
                {/* Header */}
                <header className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                            <BiLogoGmail size={20} color="#EA4335" />
                        </div>
                        <h1 className="text-lg font-semibold text-gray-900 truncate">
                            {title}
                        </h1>
                    </div>
                </header>

                <div className="space-y-4">
                    {/* 2. Email address */}
                    <SectionCard title="Email address" required>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`w-full px-3 py-2.5 text-sm text-gray-900 bg-white border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                                isEmailVerified
                                    ? 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                    : 'border-rose-300 focus:ring-rose-500 focus:border-rose-500'
                            }`}
                            placeholder="you@example.com"
                        />
                        <p className="mt-2 text-sm text-gray-500">
                            Notifications will be sent to this email address.
                        </p>

                        {!isEmailVerified && (
                            <div
                                role="alert"
                                className="mt-3 flex items-start gap-2.5 px-3.5 py-3 bg-rose-50 border border-rose-200 rounded-md"
                            >
                                <AlertCircle
                                    size={18}
                                    className="text-rose-500 shrink-0 mt-0.5"
                                />
                                <div className="text-sm text-rose-700 leading-relaxed">
                                    <div className="font-semibold">
                                        Email verification required
                                    </div>
                                    <div className="mt-0.5">
                                        Please{' '}
                                        <a
                                            href="https://mail.google.com"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-medium underline hover:text-rose-800"
                                        >
                                            check your email
                                        </a>{' '}
                                        and click the verification link.{' '}
                                        <button
                                            type="button"
                                            onClick={handleResendVerification}
                                            className="font-medium underline hover:text-rose-800"
                                        >
                                            Resend verification email
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </SectionCard>

                    {/* 3. Job Filters */}
                    <SectionCard
                        title="Job Filters"
                        required
                        subtitle="Select which filters to apply for notifications"
                    >
                        {sourceFilters.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-gray-300 rounded-lg bg-gray-50/50">
                                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                                    <FilterIcon size={20} className="text-blue-500" />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                    No job filters yet
                                </h3>
                                <p className="text-sm text-gray-500 max-w-sm mb-4">
                                    Create a filter on the Job Filters page and
                                    it will appear here so you can choose which
                                    jobs are emailed to you.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => navigate('/filters')}
                                    className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Go to Job Filters
                                </button>
                            </div>
                        ) : (
                            <>
                                <ul className="border border-gray-200 rounded-lg divide-y divide-gray-200 overflow-hidden">
                                    {sourceFilters.map((filter) => (
                                        <li
                                            key={filter.id}
                                            className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition-colors"
                                        >
                                            <span className="text-sm text-gray-900">
                                                {filter.name}
                                            </span>
                                            <Toggle
                                                enabled={!!enabledFilterIds[filter.id]}
                                                onChange={() => toggleFilter(filter.id)}
                                                size="md"
                                            />
                                        </li>
                                    ))}
                                </ul>
                                {enabledCount > 0 && (
                                    <p className="mt-3 text-xs text-gray-500">
                                        {enabledCount} filter
                                        {enabledCount === 1 ? '' : 's'} enabled —
                                        matching jobs will be emailed to {email}.
                                    </p>
                                )}
                            </>
                        )}
                    </SectionCard>

                    {/* 4. Notification Type */}
                    <SectionCard
                        title="Notification Type"
                        subtitle="Choose how detailed your notifications should be"
                    >
                        <div className="space-y-1">
                            <RadioOption
                                name="detail-level"
                                value="short"
                                checked={detailLevel === 'short'}
                                onChange={(v) =>
                                    setDetailLevel(v as NotificationDetail)
                                }
                                label="Short Notification"
                                description="Sends a brief summary of new job postings, including the title, budget, site, and time of publication. This option groups multiple projects in a single notification."
                            />
                            <RadioOption
                                name="detail-level"
                                value="detailed"
                                checked={detailLevel === 'detailed'}
                                onChange={(v) =>
                                    setDetailLevel(v as NotificationDetail)
                                }
                                label="Detailed Notification"
                                description="Provides a detailed summary of the job posting, including additional information such as short description, client rating, payment method verification and total spent. This option sends a separate notification for each new job posting."
                            >
                                <label className="flex items-start gap-2.5 px-3 py-2.5 bg-white border border-gray-200 rounded-md cursor-pointer hover:bg-gray-50 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={sendFullDescription}
                                        onChange={(e) =>
                                            setSendFullDescription(
                                                e.target.checked
                                            )
                                        }
                                        className="mt-0.5 w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer rounded shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-medium text-gray-900">
                                            Send full job description
                                        </div>
                                        <p className="mt-1 text-xs text-gray-500 leading-relaxed">
                                            By default, the job description is
                                            truncated to 150 characters to
                                            avoid sending long messages. If
                                            this option is checked, the full
                                            job description will be sent. Note:
                                            Some messengers have a maximum
                                            message length, and if the job
                                            description exceeds that value, it
                                            will be truncated anyway.
                                        </p>
                                    </div>
                                </label>
                            </RadioOption>
                        </div>

                        <div className="mt-4">
                            <button
                                type="button"
                                onClick={handleSendTest}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-100 rounded-md hover:bg-blue-100 hover:border-blue-200 transition-colors"
                            >
                                <Send size={14} />
                                Send test notification
                            </button>
                        </div>
                    </SectionCard>

                    {/* 5. Schedule & Timing */}
                    <SectionCard
                        title="Schedule & Timing"
                        subtitle="Configure when and how often to receive notifications"
                    >
                        <div className="space-y-5">
                            <div>
                                <label
                                    htmlFor="frequency"
                                    className="block text-sm font-medium text-gray-900 mb-1.5"
                                >
                                    Notification Frequency
                                </label>
                                <SelectField
                                    id="frequency"
                                    value={frequency}
                                    onChange={setFrequency}
                                    options={FREQUENCY_OPTIONS}
                                />
                                <p className="mt-1.5 text-xs text-gray-500">
                                    How often new matching jobs are bundled and
                                    delivered.
                                </p>
                            </div>

                            <div className="pt-4 border-t border-gray-100">
                                <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <div className="text-sm font-medium text-gray-900">
                                            Enable quiet hours
                                        </div>
                                        <p className="mt-0.5 text-xs text-gray-500">
                                            Pause email notifications during
                                            specific hours so they don't
                                            interrupt you.
                                        </p>
                                    </div>
                                    <Toggle
                                        enabled={quietHours}
                                        onChange={setQuietHours}
                                        size="md"
                                    />
                                </div>
                                {quietHours && (
                                    <div className="mt-4 grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                From
                                            </label>
                                            <input
                                                type="time"
                                                value={quietStart}
                                                onChange={(e) =>
                                                    setQuietStart(e.target.value)
                                                }
                                                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-600 mb-1">
                                                Until
                                            </label>
                                            <input
                                                type="time"
                                                value={quietEnd}
                                                onChange={(e) =>
                                                    setQuietEnd(e.target.value)
                                                }
                                                className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </SectionCard>

                </div>
            </div>

            {/* Sticky footer */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 z-20">
                <div className="max-w-3xl mx-auto flex items-center justify-end gap-2">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 hover:border-gray-400 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                    >
                        Save settings
                    </button>
                </div>
            </div>
        </main>
    )
}

export default EmailSetupPage
