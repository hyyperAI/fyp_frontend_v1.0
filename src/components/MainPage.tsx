import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    LineChart,
    Line,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts'
import {
    LayoutGrid,
    FileText,
    Inbox,
    Search,
    Calendar,
    RefreshCcw,
    ChevronDown,
    TrendingUp,
    TrendingDown,
    Info,
    BarChart3,
    Check,
    Sparkles,
    FileText as FileTextIcon,
} from 'lucide-react'
import { useTemplateStore, type ProposalTemplate } from './TemplateStore'
import ProposalsTab from './ProposalsTab'

// ---------------------------------------------------------------------------
// Sample data
// ---------------------------------------------------------------------------

// Proposals sent over time with Sent, Viewed, Replied, Hired breakdown.
// Data: Sent=9, Viewed=6, Replied=1, Hired=0
const proposalsSentData = [
    { date: 'Mar 26', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Mar 27', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Mar 28', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Mar 29', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Mar 30', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Mar 31', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 1', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 2', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 3', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 4', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 5', sent: 1, viewed: 1, replied: 0, hired: 0 },
    { date: 'Apr 6', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 7', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 8', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 9', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 10', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 11', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 12', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 13', sent: 1, viewed: 1, replied: 0, hired: 0 },
    { date: 'Apr 14', sent: 3, viewed: 2, replied: 1, hired: 0 },
    { date: 'Apr 15', sent: 2, viewed: 1, replied: 0, hired: 0 },
    { date: 'Apr 16', sent: 2, viewed: 1, replied: 0, hired: 0 },
    { date: 'Apr 17', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 18', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 19', sent: 0, viewed: 0, replied: 0, hired: 0 },
    { date: 'Apr 20', sent: 0, viewed: 0, replied: 0, hired: 0 },
]

const impressionsSparkData = [
    { x: 'Mar 28', v: 0 },
    { x: 'Apr 1', v: 1 },
    { x: 'Apr 4', v: 2 },
    { x: 'Apr 7', v: 3 },
    { x: 'Apr 11', v: 12 },
    { x: 'Apr 15', v: 5 },
    { x: 'Apr 20', v: 3 },
]

const flatSparkData = Array.from({ length: 10 }, (_, i) => ({
    x: i,
    v: 0,
}))

// ---------------------------------------------------------------------------
// Filter state & datasets
// ---------------------------------------------------------------------------

// Master filter state — mirrored in the URL as ?source=&template= in a real
// implementation. Here we keep everything in React state so the prototype can
// update the KPI grid, "Proposals Sent" chart, and "Proposals Breakdown"
// instantly when the user toggles filters.
type ProposalSource = 'all' | 'template'
// The template id is `'all'` for the aggregate view, otherwise the specific
// ProposalTemplate.id from the shared TemplateStore (so the options reflect
// whatever the user created in the Proposal Generator).
type TemplateId = string

type DatasetKey = 'all' | 'template-all' | 'framer' | 'webflow'

// Resolve which canned dataset to show. Named templates (Framer / Webflow) are
// matched case-insensitively against the title so the prototype can show tuned
// data when the user happens to create one of those; every other user-made
// template falls back to the aggregate "template-all" dataset.
function getDatasetKey(
    source: ProposalSource,
    templateId: TemplateId,
    templates: ProposalTemplate[],
): DatasetKey {
    if (source === 'all') return 'all'
    if (templateId === 'all') return 'template-all'
    const template = templates.find((t) => t.id === templateId)
    const slug = template?.title.trim().toLowerCase()
    if (slug === 'framer') return 'framer'
    if (slug === 'webflow') return 'webflow'
    return 'template-all'
}

interface DashboardDataset {
    metrics: {
        applied: MetricCardProps
        connects: MetricCardProps
        viewRate: MetricCardProps
        replyRate: MetricCardProps
        conversion: MetricCardProps
        cpr: MetricCardProps
    }
    chart: { date: string; value: number }[]
    breakdown: {
        max: number
        rows: { label: string; total: number; organic: number; boosted: number }[]
    }
    boost: {
        boosted: number
        connects: number
        netCost: string
        replyRate: string
        replyDelta: string
        outbid: string
    }
}

// Chart for AI-template filter: almost all activity in a single tight window
// around Apr 17. Empty days stay at 0 so the area chart feels clean.
function makeSpikeChart(peak: number) {
    return proposalsSentData.map((d) => {
        if (d.date === 'Apr 14') return { ...d, value: Math.max(1, Math.round(peak * 0.35)) }
        if (d.date === 'Apr 15') return { ...d, value: Math.max(1, Math.round(peak * 0.55)) }
        if (d.date === 'Apr 16') return { ...d, value: Math.max(1, Math.round(peak * 0.75)) }
        if (d.date === 'Apr 17') return { ...d, value: peak }
        if (d.date === 'Apr 18') return { ...d, value: Math.max(0, Math.round(peak * 0.25)) }
        return { ...d, value: 0 }
    })
}

const DASHBOARD_DATA: Record<DatasetKey, DashboardDataset> = {
    all: {
        metrics: {
            applied: {
                title: 'Applied',
                value: '9',
                trend: { direction: 'up', label: '50%' },
            },
            connects: { title: 'Connects spent', value: '130', subValue: '($20)' },
            viewRate: {
                title: 'View rate',
                value: '66.67%',
                trend: { direction: 'down', label: '16.67%' },
            },
            replyRate: {
                title: 'Reply rate',
                value: '11.11%',
                trend: { direction: 'down', label: '5.56%' },
            },
            conversion: {
                title: 'Conversion rate',
                value: '16.67%',
                trend: { direction: 'down', label: '16.66%' },
            },
            cpr: {
                title: 'CPR & Reply cost',
                value: '130',
                subValue: '($19.50)',
                trend: { direction: 'up', label: '7%' },
            },
        },
        chart: proposalsSentData,
        breakdown: {
            max: 9,
            rows: [
                { label: 'Sent', total: 9, organic: 3, boosted: 6 },
                { label: 'Viewed', total: 6, organic: 2, boosted: 4 },
                { label: 'Replied', total: 1, organic: 1, boosted: 0 },
                { label: 'Hired', total: 0, organic: 0, boosted: 0 },
            ],
        },
        boost: {
            boosted: 7,
            connects: 28,
            netCost: '$4.20',
            replyRate: '0%',
            replyDelta: '-100.0%',
            outbid: '14.3%',
        },
    },
    'template-all': {
        metrics: {
            applied: { title: 'Applied', value: '4', trend: { direction: 'up', label: '100%' } },
            connects: { title: 'Connects spent', value: '43', subValue: '($6)' },
            viewRate: {
                title: 'View rate',
                value: '75%',
                trend: { direction: 'up', label: '100%' },
            },
            replyRate: { title: 'Reply rate', value: '0%' },
            conversion: { title: 'Conversion rate', value: '0%' },
            cpr: { title: 'CPR & Reply cost', value: '0', subValue: '($0.00)' },
        },
        chart: makeSpikeChart(4),
        breakdown: {
            max: 4,
            rows: [
                { label: 'Sent', total: 4, organic: 1, boosted: 3 },
                { label: 'Viewed', total: 3, organic: 1, boosted: 2 },
                { label: 'Replied', total: 0, organic: 0, boosted: 0 },
                { label: 'Hired', total: 0, organic: 0, boosted: 0 },
            ],
        },
        boost: {
            boosted: 3,
            connects: 6,
            netCost: '$0.90',
            replyRate: '0%',
            replyDelta: '0%',
            outbid: '33.3%',
        },
    },
    framer: {
        metrics: {
            applied: { title: 'Applied', value: '3', trend: { direction: 'up', label: '60%' } },
            connects: { title: 'Connects spent', value: '28', subValue: '($4)' },
            viewRate: {
                title: 'View rate',
                value: '66.67%',
                trend: { direction: 'up', label: '33%' },
            },
            replyRate: { title: 'Reply rate', value: '0%' },
            conversion: { title: 'Conversion rate', value: '0%' },
            cpr: { title: 'CPR & Reply cost', value: '0', subValue: '($0.00)' },
        },
        chart: makeSpikeChart(3),
        breakdown: {
            max: 3,
            rows: [
                { label: 'Sent', total: 3, organic: 1, boosted: 2 },
                { label: 'Viewed', total: 2, organic: 1, boosted: 1 },
                { label: 'Replied', total: 0, organic: 0, boosted: 0 },
                { label: 'Hired', total: 0, organic: 0, boosted: 0 },
            ],
        },
        boost: {
            boosted: 2,
            connects: 4,
            netCost: '$0.60',
            replyRate: '0%',
            replyDelta: '0%',
            outbid: '50.0%',
        },
    },
    webflow: {
        metrics: {
            applied: { title: 'Applied', value: '1', trend: { direction: 'up', label: '40%' } },
            connects: { title: 'Connects spent', value: '15', subValue: '($2)' },
            viewRate: {
                title: 'View rate',
                value: '100%',
                trend: { direction: 'up', label: '50%' },
            },
            replyRate: { title: 'Reply rate', value: '0%' },
            conversion: { title: 'Conversion rate', value: '0%' },
            cpr: { title: 'CPR & Reply cost', value: '0', subValue: '($0.00)' },
        },
        chart: makeSpikeChart(1),
        breakdown: {
            max: 1,
            rows: [
                { label: 'Sent', total: 1, organic: 0, boosted: 1 },
                { label: 'Viewed', total: 1, organic: 0, boosted: 1 },
                { label: 'Replied', total: 0, organic: 0, boosted: 0 },
                { label: 'Hired', total: 0, organic: 0, boosted: 0 },
            ],
        },
        boost: {
            boosted: 1,
            connects: 2,
            netCost: '$0.30',
            replyRate: '0%',
            replyDelta: '0%',
            outbid: '0%',
        },
    },
}

const SOURCE_OPTIONS: { id: ProposalSource; label: string }[] = [
    { id: 'all', label: 'All proposals' },
    { id: 'template', label: 'By Proposal Template' },
]

// ---------------------------------------------------------------------------
// Sub-navigation (tabs)
// ---------------------------------------------------------------------------

type TabKey = 'overview' | 'proposals' | 'invites' | 'jobs'

interface Tab {
    key: TabKey
    label: string
    icon: React.ReactNode
}

const tabs: Tab[] = [
    { key: 'overview', label: 'Overview', icon: <LayoutGrid size={15} /> },
    { key: 'proposals', label: 'Proposals', icon: <FileText size={15} /> },
    { key: 'invites', label: 'Invites', icon: <Inbox size={15} /> },
    { key: 'jobs', label: 'Jobs Search Statistics', icon: <Search size={15} /> },
]

function SubNavigation({
    active,
    onChange,
}: {
    active: TabKey
    onChange: (k: TabKey) => void
}) {
    return (
        <div className="inline-flex items-center p-1 bg-white border border-gray-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            {tabs.map((t) => {
                const isActive = t.key === active
                return (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => onChange(t.key)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                            isActive
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                    >
                        <span className={isActive ? 'text-blue-600' : 'text-gray-400'}>
                            {t.icon}
                        </span>
                        {t.label}
                    </button>
                )
            })}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Date Range Picker
// ---------------------------------------------------------------------------

export type DateRangeOption = '7d' | '14d' | '30d' | '90d';

interface DateRangePickerProps {
    value: DateRangeOption;
    onChange: (range: DateRangeOption) => void;
}

const DATE_RANGE_OPTIONS: { id: DateRangeOption; label: string; days: number }[] = [
    { id: '7d', label: 'Last 7 days', days: 7 },
    { id: '14d', label: 'Last 2 weeks', days: 14 },
    { id: '30d', label: 'Last 30 days', days: 30 },
    { id: '90d', label: 'Last 3 months', days: 90 },
];

function DateRangePicker({ value, onChange }: DateRangePickerProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const current = DATE_RANGE_OPTIONS.find((o) => o.id === value);

    useEffect(() => {
        if (!open) return;
        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                aria-label="Select date range"
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-300 transition-colors text-sm text-gray-700"
            >
                <Calendar size={14} className="text-gray-500" />
                {current?.label ?? 'Select range'}
                <ChevronDown
                    size={14}
                    className={`text-gray-400 transition-transform duration-150 ${
                        open ? 'rotate-180' : ''
                    }`}
                />
            </button>
            {open && (
                <div
                    role="listbox"
                    className="absolute right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-lg py-1 z-30"
                    style={{
                        minWidth: 180,
                        boxShadow: '0 10px 30px -8px rgba(15,23,42,0.18)',
                    }}
                >
                    {DATE_RANGE_OPTIONS.map((opt) => {
                        const selected = opt.id === value;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                    onChange(opt.id);
                                    setOpen(false);
                                }}
                                className={`w-full text-left px-3 py-1.5 text-sm flex items-center justify-between gap-6 transition-colors ${
                                    selected
                                        ? 'text-blue-700 bg-blue-50/60'
                                        : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <span>{opt.label}</span>
                                {selected && <Check size={14} className="text-blue-600" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Filter bar
// ---------------------------------------------------------------------------

function AvatarCircle({ initials }: { initials: string }) {
    // Rehan's avatar — a warm orange circle with his initial. Keeps the
    // profile-picker feeling human without pulling in a real image.
    return (
        <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-[11px] font-semibold shrink-0"
            style={{
                background:
                    'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
            }}
        >
            {initials}
        </span>
    )
}

// A lightweight select: button + anchored menu, click-outside to close.
// Kept local so the filter bar stays self-contained and the menu animation
// behaves the same way for both the primary and secondary dropdowns.
interface SelectOption<T extends string> {
    id: T
    label: string
    Icon?: React.ComponentType<{ size?: number; className?: string }>
}

function SelectDropdown<T extends string>({
    value,
    options,
    onChange,
    ariaLabel,
    menuWidth,
    renderTrigger,
}: {
    value: T
    options: SelectOption<T>[]
    onChange: (id: T) => void
    ariaLabel: string
    menuWidth?: number
    renderTrigger?: (current: SelectOption<T> | undefined, open: boolean) => React.ReactNode
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const current = options.find((o) => o.id === value)

    useEffect(() => {
        if (!open) return
        const onDown = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false)
        }
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onDown)
            document.removeEventListener('keydown', onKey)
        }
    }, [open])

    return (
        <div className="relative" ref={ref}>
            {renderTrigger ? (
                <div onClick={() => setOpen((v) => !v)} aria-label={ariaLabel}>
                    {renderTrigger(current, open)}
                </div>
            ) : (
                <button
                    type="button"
                    aria-label={ariaLabel}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    onClick={() => setOpen((v) => !v)}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-300 transition-colors text-sm text-gray-700 whitespace-nowrap"
                >
                    {current?.Icon ? (
                        <current.Icon size={13} className="text-blue-500" />
                    ) : null}
                    {current?.label}
                    <ChevronDown
                        size={14}
                        className={`text-gray-400 transition-transform duration-150 ${
                            open ? 'rotate-180' : ''
                        }`}
                    />
                </button>
            )}
            {open && (
                <div
                    role="listbox"
                    className="absolute left-0 top-full mt-1.5 bg-white border border-gray-200 rounded-lg py-1 z-30"
                    style={{
                        minWidth: menuWidth ?? 200,
                        boxShadow: '0 10px 30px -8px rgba(15,23,42,0.18)',
                    }}
                >
                    {options.map((opt) => {
                        const selected = opt.id === value
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                onClick={() => {
                                    onChange(opt.id)
                                    setOpen(false)
                                }}
                                className={`w-full text-left px-3 py-1.5 text-sm flex items-center justify-between gap-6 transition-colors ${
                                    selected
                                        ? 'text-blue-700 bg-blue-50/60'
                                        : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <span className="inline-flex items-center gap-2">
                                    {opt.Icon ? (
                                        <opt.Icon
                                            size={13}
                                            className={selected ? 'text-blue-500' : 'text-gray-400'}
                                        />
                                    ) : null}
                                    {opt.label}
                                </span>
                                {selected && <Check size={14} className="text-blue-600" />}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

interface FilterBarProps {
    source: ProposalSource
    onSourceChange: (s: ProposalSource) => void
    template: TemplateId
    onTemplateChange: (t: TemplateId) => void
    templates: ProposalTemplate[]
    dateRange: DateRangeOption
    onDateRangeChange: (r: DateRangeOption) => void
}

function FilterBar({
    source,
    onSourceChange,
    template,
    onTemplateChange,
    templates,
    dateRange,
    onDateRangeChange,
}: FilterBarProps) {
    const showTemplateFilter = source === 'template'

    // Decorate the source options with a tiny sparkle icon on the AI option so
    // it's visually obvious which choice triggers the template experience.
    const sourceOptions = useMemo<SelectOption<ProposalSource>[]>(
        () => [
            { id: 'all', label: 'All proposals' },
            { id: 'template', label: 'By Proposal Template', Icon: Sparkles },
        ],
        [],
    )

    // Build the template options from the live TemplateStore. The aggregate
    // row's label always carries the current count, so when the user creates
    // a new template in the Proposal Generator it immediately shows up here.
    const templateOptions = useMemo<SelectOption<TemplateId>[]>(() => {
        const aggregate: SelectOption<TemplateId> = {
            id: 'all',
            label: `All templates (${templates.length})`,
        }
        const perTemplate: SelectOption<TemplateId>[] = templates.map((t) => ({
            id: t.id,
            label: t.title?.trim() || 'Untitled template',
            Icon: FileTextIcon,
        }))
        return [aggregate, ...perTemplate]
    }, [templates])

    return (
        <div className="flex items-center justify-between gap-4 flex-wrap">
            {/* Left group */}
            <div className="flex items-center gap-2 flex-wrap">
                <button
                    type="button"
                    className="inline-flex items-center gap-2 pl-1 pr-2.5 py-1 bg-white border border-gray-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-300 transition-colors"
                >
                    <AvatarCircle initials="R" />
                    <span className="text-sm font-semibold text-gray-900">
                        Rehan Sajid
                    </span>
                    <ChevronDown size={14} className="text-gray-400" />
                </button>

                <SelectDropdown<ProposalSource>
                    ariaLabel="Proposal source"
                    value={source}
                    onChange={onSourceChange}
                    options={sourceOptions}
                    menuWidth={220}
                />

                {/* Secondary filter — conditionally visible. We animate max-width
                    + opacity so the row doesn't jump when it appears or disappears. */}
                <div
                    aria-hidden={!showTemplateFilter}
                    style={{
                        maxWidth: showTemplateFilter ? 280 : 0,
                        opacity: showTemplateFilter ? 1 : 0,
                        marginLeft: showTemplateFilter ? 0 : -8,
                        transform: showTemplateFilter
                            ? 'translateX(0)'
                            : 'translateX(-4px)',
                        transition:
                            'max-width 240ms ease, opacity 180ms ease, margin 240ms ease, transform 220ms ease',
                        overflow: 'hidden',
                        pointerEvents: showTemplateFilter ? 'auto' : 'none',
                    }}
                >
                    <SelectDropdown<TemplateId>
                        ariaLabel="Proposal template"
                        value={template}
                        onChange={onTemplateChange}
                        options={templateOptions}
                        menuWidth={220}
                    />
                </div>
            </div>

            {/* Right group */}
            <div className="flex items-center gap-3 flex-wrap">
                <DateRangePicker value={dateRange} onChange={onDateRangeChange} />
                <button
                    type="button"
                    className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <RefreshCcw size={12} />
                    Last sync: 11 hours ago
                </button>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Metric card
// ---------------------------------------------------------------------------

type TrendDirection = 'up' | 'down' | null

interface MetricCardProps {
    title: string
    value: string
    subValue?: string
    trend?: {
        direction: TrendDirection
        label: string
    }
    muted?: boolean
}

function MetricCard({ title, value, subValue, trend, muted = false }: MetricCardProps) {
    const trendColor =
        trend?.direction === 'up'
            ? 'text-emerald-600'
            : trend?.direction === 'down'
            ? 'text-rose-600'
            : 'text-gray-500'
    const trendBg =
        trend?.direction === 'up'
            ? 'bg-emerald-50'
            : trend?.direction === 'down'
            ? 'bg-rose-50'
            : 'bg-gray-50'
    const TrendIcon =
        trend?.direction === 'up'
            ? TrendingUp
            : trend?.direction === 'down'
            ? TrendingDown
            : null

    return (
        <div
            className="flex flex-col gap-2 p-4 bg-white border border-gray-200 rounded-xl transition-colors hover:border-gray-300"
            style={{
                boxShadow:
                    '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
            }}
        >
            <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-500 leading-tight">
                    {title}
                </span>
                <Info size={12} className="text-gray-300 shrink-0" />
            </div>
            <div className="flex items-baseline gap-1.5 flex-wrap">
                <span
                    className={`text-2xl font-bold leading-none tracking-tight ${
                        muted ? 'text-gray-300' : 'text-gray-900'
                    }`}
                >
                    {value}
                </span>
                {subValue && (
                    <span className="text-sm font-medium text-gray-500">
                        {subValue}
                    </span>
                )}
            </div>
            {trend && TrendIcon ? (
                <span
                    className={`inline-flex items-center gap-1 self-start px-1.5 py-0.5 rounded-md text-[11px] font-semibold ${trendBg} ${trendColor}`}
                >
                    <TrendIcon size={11} />
                    {trend.label}
                </span>
            ) : (
                <span className="inline-flex h-[20px]" />
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Proposals Sent — area chart (large column)
// ---------------------------------------------------------------------------

function ProposalsSentChart({ data }: { data: { date: string; sent: number; viewed: number; replied: number; hired: number }[] }) {
    return (
        <div
            className="flex flex-col h-full w-full p-5 bg-white border border-gray-200 rounded-xl"
            style={{
                boxShadow:
                    '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
            }}
        >
            <div className="flex items-center justify-between mb-4 shrink-0">
                <h3 className="text-sm font-semibold text-gray-900">Proposals Sent</h3>
                <Info size={13} className="text-gray-300" />
            </div>
            <div className="flex-1 min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={data}
                        margin={{ top: 5, right: 8, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid
                            stroke="#F1F5F9"
                            vertical={false}
                            strokeDasharray="0"
                        />
                        <XAxis
                            dataKey="date"
                            tick={{ fill: '#94A3B8', fontSize: 11 }}
                            tickLine={false}
                            axisLine={{ stroke: '#E5E7EB' }}
                            interval={3}
                        />
                        <YAxis
                            tick={{ fill: '#94A3B8', fontSize: 11 }}
                            tickLine={false}
                            axisLine={false}
                            width={32}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: 8,
                                border: '1px solid #E5E7EB',
                                fontSize: 12,
                                boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                            }}
                            labelStyle={{ color: '#475569', fontWeight: 500 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="sent"
                            stroke="#6B7280"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#6B7280', strokeWidth: 0 }}
                            activeDot={{ r: 5, strokeWidth: 0, fill: '#6B7280' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="viewed"
                            stroke="#3B82F6"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#3B82F6', strokeWidth: 0 }}
                            activeDot={{ r: 5, strokeWidth: 0, fill: '#3B82F6' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="replied"
                            stroke="#8B5CF6"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#8B5CF6', strokeWidth: 0 }}
                            activeDot={{ r: 5, strokeWidth: 0, fill: '#8B5CF6' }}
                        />
                        <Line
                            type="monotone"
                            dataKey="hired"
                            stroke="#10B981"
                            strokeWidth={2}
                            dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
                            activeDot={{ r: 5, strokeWidth: 0, fill: '#10B981' }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-5 pt-2 shrink-0 flex-wrap">
                <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-0.5 rounded-full" style={{ background: '#6B7280' }} />
                    <span className="text-xs text-gray-500">Sent</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-0.5 rounded-full" style={{ background: '#3B82F6' }} />
                    <span className="text-xs text-gray-500">Viewed</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-0.5 rounded-full" style={{ background: '#8B5CF6' }} />
                    <span className="text-xs text-gray-500">Replied</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-0.5 rounded-full" style={{ background: '#10B981' }} />
                    <span className="text-xs text-gray-500">Hired</span>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Proposals Breakdown — stacked horizontal bars
// ---------------------------------------------------------------------------

interface BreakdownRowProps {
    label: string
    total: number
    organic: number
    boosted: number
    max: number
}

function BreakdownRow({ label, total, organic, boosted, max }: BreakdownRowProps) {
    const organicPct = (organic / max) * 100
    const boostedPct = (boosted / max) * 100
    return (
        <div className="grid items-center gap-3" style={{ gridTemplateColumns: '64px 1fr 28px' }}>
            <span className="text-sm text-gray-600">{label}</span>
            <div className="relative h-5 bg-gray-100 rounded-full overflow-hidden">
                <div className="absolute inset-0 flex">
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${organicPct}%`,
                            background: 'linear-gradient(90deg, #5EEAD4 0%, #2DD4BF 100%)',
                        }}
                    />
                    <div
                        className="h-full rounded-full"
                        style={{
                            width: `${boostedPct}%`,
                            background: 'linear-gradient(90deg, #3B82F6 0%, #2563EB 100%)',
                        }}
                    />
                </div>
            </div>
            <span className="text-sm font-semibold text-gray-900 text-right">{total}</span>
        </div>
    )
}

function ProposalsBreakdownCard({
    rows,
    max,
}: {
    rows: { label: string; total: number; organic: number; boosted: number }[]
    max: number
}) {
    const safeMax = Math.max(max, 1)
    return (
        <div
            className="flex flex-col h-full w-full p-5 bg-white border border-gray-200 rounded-xl"
            style={{
                boxShadow:
                    '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
            }}
        >
            <div className="flex items-center justify-between shrink-0">
                <h3 className="text-sm font-semibold text-gray-900">Proposals Breakdown</h3>
                <Info size={13} className="text-gray-300" />
            </div>
            <div className="flex flex-col gap-3.5 flex-1 justify-center">
                {rows.map((r) => (
                    <BreakdownRow
                        key={r.label}
                        label={r.label}
                        total={r.total}
                        organic={r.organic}
                        boosted={r.boosted}
                        max={safeMax}
                    />
                ))}
            </div>
            <div className="flex items-center gap-4 pt-3 shrink-0">
                <div className="flex items-center gap-2">
                    <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ background: '#2DD4BF' }}
                    />
                    <span className="text-xs text-gray-600">Organic</span>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className="inline-block w-2.5 h-2.5 rounded-full"
                        style={{ background: '#2563EB' }}
                    />
                    <span className="text-xs text-gray-600">Boosted</span>
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Boost effectiveness card
// ---------------------------------------------------------------------------

interface BoostRowProps {
    label: string
    value: React.ReactNode
}

function BoostRow({ label, value }: BoostRowProps) {
    return (
        <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{label}</span>
            <span className="text-sm font-semibold text-gray-900">{value}</span>
        </div>
    )
}

function BoostEffectivenessCard({
    boost,
}: {
    boost: DashboardDataset['boost']
}) {
    const isNegative = boost.replyDelta.trim().startsWith('-')
    return (
        <div
            className="flex flex-col h-full w-full p-5 bg-white border border-gray-200 rounded-xl"
            style={{
                boxShadow:
                    '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
            }}
        >
            <div className="flex items-center justify-between mb-3 shrink-0">
                <h3 className="text-sm font-semibold text-gray-900">
                    Proposals Boost Effectiveness
                </h3>
                <Info size={13} className="text-gray-300" />
            </div>
            <div className="flex flex-col gap-3 flex-1 justify-center">
            <BoostRow label="Boosted proposals" value={boost.boosted} />
            <BoostRow label="Connects spent" value={boost.connects} />
            <BoostRow label="Net cost" value={boost.netCost} />
            <BoostRow
                label="Reply rate"
                value={
                    <span className="inline-flex items-center gap-1.5">
                        <span className="text-gray-900">{boost.replyRate}</span>
                        {boost.replyDelta && boost.replyDelta !== '0%' ? (
                            <span
                                className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                                    isNegative ? 'text-rose-600' : 'text-emerald-600'
                                }`}
                            >
                                {isNegative ? (
                                    <TrendingDown size={11} />
                                ) : (
                                    <TrendingUp size={11} />
                                )}
                                {boost.replyDelta}
                            </span>
                        ) : null}
                    </span>
                }
            />
            <BoostRow label="Outbid rate" value={boost.outbid} />
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Profile metrics — small cards with sparklines
// ---------------------------------------------------------------------------

interface SparklineProps {
    data: { x: string | number; v: number }[]
    color: string
    fillId: string
    flat?: boolean
}

function Sparkline({ data, color, fillId, flat = false }: SparklineProps) {
    // A flat sparkline is rendered as a thin axis line so the card still has
    // a visual footprint in the "nothing happened yet" case.
    if (flat) {
        return (
            <div className="relative h-[58px] w-full">
                <div
                    className="absolute left-0 right-0 bottom-4 h-px"
                    style={{ background: '#E5E7EB' }}
                />
                <div className="absolute left-0 right-0 -bottom-0 flex justify-between px-1 text-[10px] text-gray-400">
                    <span>Mar 28</span>
                    <span>Apr 1</span>
                    <span>Apr 4</span>
                    <span>Apr 7</span>
                    <span>Apr 11</span>
                    <span>Apr 15</span>
                    <span>Apr 20</span>
                </div>
            </div>
        )
    }
    return (
        <div className="relative h-[58px] w-full">
            <ResponsiveContainer width="100%" height={44}>
                <AreaChart data={data} margin={{ top: 2, right: 2, left: 2, bottom: 0 }}>
                    <defs>
                        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
                            <stop offset="100%" stopColor={color} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <Area
                        type="monotone"
                        dataKey="v"
                        stroke={color}
                        strokeWidth={1.75}
                        fill={`url(#${fillId})`}
                    />
                </AreaChart>
            </ResponsiveContainer>
            <div className="absolute left-0 right-0 -bottom-0 flex justify-between px-1 text-[10px] text-gray-400">
                <span>Mar 28</span>
                <span>Apr 1</span>
                <span>Apr 4</span>
                <span>Apr 7</span>
                <span>Apr 11</span>
                <span>Apr 15</span>
                <span>Apr 20</span>
            </div>
        </div>
    )
}

interface ProfileMetricCardProps {
    children: React.ReactNode
    className?: string
}

function ProfileMetricCard({ children, className = '' }: ProfileMetricCardProps) {
    return (
        <div
            className={`flex flex-col gap-3 p-4 bg-white border border-gray-200 rounded-xl ${className}`}
            style={{
                boxShadow:
                    '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
            }}
        >
            {children}
        </div>
    )
}

function DualStat({
    labelA,
    valueA,
    labelB,
    valueB,
}: {
    labelA: string
    valueA: React.ReactNode
    labelB: string
    valueB: React.ReactNode
}) {
    return (
        <div className="grid grid-cols-2 gap-4">
            <div>
                <div className="text-xs text-gray-500">{labelA}</div>
                <div className="text-xl font-bold text-gray-900 mt-1">{valueA}</div>
            </div>
            <div>
                <div className="text-xs text-gray-500">{labelB}</div>
                <div className="text-xl font-bold text-gray-900 mt-1">{valueB}</div>
            </div>
        </div>
    )
}

function ProfileMetricsSection() {
    return (
        <section
            className="mt-8 p-5 md:p-6 rounded-2xl"
            style={{ background: '#F8FAFC', border: '1px solid #EEF2F7' }}
        >
            <div className="flex items-center gap-2 mb-5">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white border border-gray-200 text-blue-600">
                    <BarChart3 size={15} />
                </span>
                <h2 className="text-base font-semibold text-gray-900">Profile Metrics</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {/* Invites */}
                <ProfileMetricCard>
                    <DualStat
                        labelA="Invites (Organic)"
                        valueA="0"
                        labelB="Invites (Paid)"
                        valueB="0"
                    />
                    <Sparkline data={flatSparkData} color="#60A5FA" fillId="fillInvites" flat />
                </ProfileMetricCard>

                {/* Profile Views */}
                <ProfileMetricCard>
                    <DualStat
                        labelA="Profile Views (Organic)"
                        valueA="0"
                        labelB="Profile Views (Paid)"
                        valueB="0"
                    />
                    <Sparkline data={flatSparkData} color="#818CF8" fillId="fillViews" flat />
                </ProfileMetricCard>

                {/* Impressions / Clicks / CTR */}
                <ProfileMetricCard>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <div className="text-xs text-gray-500">Impressions</div>
                            <div className="text-xl font-bold text-gray-900 mt-1">44</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">Clicks</div>
                            <div className="text-xl font-bold text-gray-900 mt-1">0</div>
                        </div>
                        <div>
                            <div className="text-xs text-gray-500">CTR</div>
                            <div className="text-xl font-bold text-gray-900 mt-1">0.00%</div>
                        </div>
                    </div>
                    <Sparkline
                        data={impressionsSparkData}
                        color="#2563EB"
                        fillId="fillImpressions"
                    />
                </ProfileMetricCard>
            </div>
        </section>
    )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function MainPage() {
    const [activeTab, setActiveTab] = useState<TabKey>('overview')
    const [source, setSource] = useState<ProposalSource>('all')
    const [template, setTemplate] = useState<TemplateId>('all')
    const [dateRange, setDateRange] = useState<DateRangeOption>('30d')

    // The template list is sourced from the shared TemplateStore (populated by
    // the Proposal Generator), so any new / renamed / deleted template there
    // automatically flows into this dropdown.
    const { templates } = useTemplateStore()

    // If the template currently pinned in the filter is removed in the
    // Generator, gracefully fall back to the aggregate so the dashboard
    // doesn't stall on a stale id.
    useEffect(() => {
        if (template !== 'all' && !templates.some((t) => t.id === template)) {
            setTemplate('all')
        }
    }, [templates, template])

    // Simulate the "data refresh" when filters change. In a real build this
    // would be an async fetch keyed on `?source=&template=` — we key a render
    // token so the charts remount and animate in their new values.
    const datasetKey = getDatasetKey(source, template, templates)
    const data = DASHBOARD_DATA[datasetKey]

    const handleSourceChange = (next: ProposalSource) => {
        setSource(next)
        // When leaving the template mode, reset the specific-template selection
        // so the user doesn't return later to a stale selection.
        if (next === 'all') setTemplate('all')
    }

    return (
        <main className="flex-1" style={{ background: '#F8FAFC' }}>
            {/* Filter-refresh animation. Tiny opacity/translate so the reflow
                reads as a data refresh rather than a layout hop. */}
            <style>{`
                @keyframes dashboardFadeIn {
                    from { opacity: 0; transform: translateY(4px); }
                    to   { opacity: 1; transform: translateY(0); }
                }
                .dashboard-fade-in {
                    animation: dashboardFadeIn 220ms ease-out;
                }
            `}</style>
            <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-8">
                {/* Sub-nav + date range — sub-nav sits left, date chip right.
                    The date picker sits next to the tabs when Proposals is
                    active so the filter-bar row below can stay focused on the
                    proposal filters themselves (status, export, etc.). */}
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                    <SubNavigation active={activeTab} onChange={setActiveTab} />
                    {activeTab === 'proposals' && (
                        <DateRangePicker value={dateRange} onChange={setDateRange} />
                    )}
                </div>

                {activeTab === 'proposals' ? (
                    <ProposalsTab />
                ) : (
                    <>
                        {/* Filter bar */}
                        <div className="mb-6">
                            <FilterBar
                                source={source}
                                onSourceChange={handleSourceChange}
                                template={template}
                                onTemplateChange={setTemplate}
                                templates={templates}
                                dateRange={dateRange}
                                onDateRangeChange={setDateRange}
                            />
                        </div>

                        {/* 6 metric cards — re-keyed on the dataset so each switch fades
                            in and re-renders the values instead of mutating in place. */}
                        <div
                            key={datasetKey}
                            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6 dashboard-fade-in"
                        >
                            <MetricCard {...data.metrics.applied} />
                            <MetricCard {...data.metrics.connects} />
                            <MetricCard {...data.metrics.viewRate} />
                            <MetricCard {...data.metrics.replyRate} />
                            <MetricCard {...data.metrics.conversion} />
                            <MetricCard {...data.metrics.cpr} />
                        </div>

                        {/* Charts row: 3-column layout with equal height */}
                        <div
                            key={`charts-${datasetKey}`}
                            className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch dashboard-fade-in"
                        >
                            <div className="flex min-h-[380px]">
                                <ProposalsSentChart data={data.chart} />
                            </div>
                            <div className="flex min-h-[380px]">
                                <ProposalsBreakdownCard
                                    rows={data.breakdown.rows}
                                    max={data.breakdown.max}
                                />
                            </div>
                            <div className="flex min-h-[380px]">
                                <BoostEffectivenessCard boost={data.boost} />
                            </div>
                        </div>

                        {/* Profile Metrics */}
                        <ProfileMetricsSection />
                    </>
                )}
            </div>
        </main>
    )
}

export default MainPage
