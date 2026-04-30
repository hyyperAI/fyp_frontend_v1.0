import React, { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SiDiscord } from 'react-icons/si'
import {
    Send,
    ChevronDown,
    FilterIcon,
    AlertCircle,
    Info,
} from 'lucide-react'
import { toast } from 'sonner'
import Toggle from './Toggle.tsx'
import { useFilterStore } from './FilterStore.tsx'
import {
    useNotificationStore,
    type SavedNotification,
} from './NotificationStore.tsx'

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

type NotificationDetail = 'short' | 'detailed'

const FREQUENCY_OPTIONS = [
    { value: '10m', label: 'Every 10 minutes' },
    { value: '30m', label: 'Every 30 minutes' },
    { value: '1h', label: 'Hourly' },
    { value: '4h', label: 'Every 4 hours' },
    { value: '1d', label: 'Daily' },
]

function DiscordSetupPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { filters: sourceFilters } = useFilterStore()
    const { addNotification, updateNotification } = useNotificationStore()

    const editingNotification = (location.state as {
        editing?: SavedNotification
    } | null)?.editing ?? null
    const isEditing = !!editingNotification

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

    const [webhookUrl, setWebhookUrl] = useState(
        editingNotification?.webhookUrl ?? ''
    )
    const title = editingNotification?.name ?? 'Notification to Discord'

    const isValidWebhookUrl = webhookUrl.trim().length > 0 && 
        (webhookUrl.includes('discord.com/api/webhooks') || webhookUrl.startsWith('https://'))

    const handleResendVerification = () => {
        toast.success(`Test notification sent to Discord webhook`)
    }

    const [detailLevel, setDetailLevel] = useState<NotificationDetail>(
        editingNotification?.detailLevel ?? 'detailed'
    )
    const [sendFullDescription, setSendFullDescription] = useState(
        editingNotification?.sendFullDescription ?? false
    )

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
        navigate('/notifications')
    }

    const handleSave = () => {
        const enabledIds = Object.entries(enabledFilterIds)
            .filter(([, v]) => v)
            .map(([k]) => k)

        const frequencyOption = FREQUENCY_OPTIONS.find(
            (opt) => opt.value === frequency
        )

        const payload = {
            channel: 'discord' as const,
            name: title,
            webhookUrl,
            enabledFilterIds: enabledIds,
            frequency,
            frequencyLabel: frequencyOption?.label ?? frequency,
            detailLevel,
            sendFullDescription:
                detailLevel === 'detailed' ? sendFullDescription : false,
            quietHours: quietHours ? { start: quietStart, end: quietEnd } : null,
        }

        if (isEditing && editingNotification) {
            updateNotification(editingNotification.id, payload)
            navigate('/notifications', { state: { justUpdated: true } })
        } else {
            addNotification(payload)
            navigate('/notifications', { state: { justSaved: true } })
        }
    }

    const handleSendTest = () => {
        toast.success(`Test notification sent to Discord webhook`)
    }

    return (
        <main className="flex-1 bg-gray-50">
            <div className="max-w-3xl mx-auto px-6 py-8 pb-32">
                <header className="flex items-center justify-between mb-6 gap-4 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0">
                            <SiDiscord size={20} color="#5865F2" />
                        </div>
                        <h1 className="text-lg font-semibold text-gray-900 truncate">
                            {title}
                        </h1>
                    </div>
                </header>

                <div className="space-y-4">
                    <SectionCard title="Discord Webhook Configuration" required>
                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="webhookUrl"
                                    className="block text-sm font-medium text-gray-900 mb-1.5"
                                >
                                    Webhook URL
                                </label>
                                <input
                                    id="webhookUrl"
                                    type="url"
                                    value={webhookUrl}
                                    onChange={(e) => setWebhookUrl(e.target.value)}
                                    className={`w-full px-3 py-2.5 text-sm text-gray-900 bg-white border rounded-md focus:outline-none focus:ring-2 transition-colors ${
                                        webhookUrl.length === 0
                                            ? 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            : isValidWebhookUrl
                                            ? 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                                            : 'border-rose-300 focus:ring-rose-500 focus:border-rose-500'
                                    }`}
                                    placeholder="https://discord.com/api/webhooks/123456789/abcdefghijkl"
                                />
                                <p className="mt-1.5 text-xs text-gray-500">
                                    Get your webhook URL from Discord server settings → Integrations → Webhooks
                                </p>
                            </div>
                        </div>

                        <div
                            className="mt-4 flex items-start gap-2.5 px-3.5 py-3 bg-blue-50 border border-blue-200 rounded-md"
                        >
                            <Info
                                size={18}
                                className="text-blue-500 shrink-0 mt-0.5"
                            />
                            <div className="text-sm text-blue-700 leading-relaxed">
                                <div className="font-semibold">How to get your Discord Webhook URL</div>
                                <div className="mt-0.5">
                                    1. In Discord, go to your server settings.{' '}
                                    2. Navigate to Integrations → Webhooks.{' '}
                                    3. Create a new webhook or copy an existing one's URL.
                                </div>
                            </div>
                        </div>
                    </SectionCard>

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
                                    jobs are sent to your Discord channel.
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
                                        matching jobs will be sent to Discord webhook.
                                    </p>
                                )}
                            </>
                        )}
                    </SectionCard>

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
                                            job description will be sent.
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
                                            Pause Discord notifications during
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

export default DiscordSetupPage