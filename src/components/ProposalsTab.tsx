import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
    Calendar,
    ChevronDown,
    FileText,
    Info,
    RefreshCcw,
    Zap,
    History,
    Download,
    ExternalLink,
    Check,
    Sparkles,
} from 'lucide-react'
import { useTemplateStore } from './TemplateStore'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ProposalSource = 'all' | 'template'
type TemplateId = string
type StatusFilter = 'all' | 'sent' | 'viewed' | 'replied' | 'hired'
type ProposalStatus = 'Sent' | 'Viewed' | 'Replied' | 'Hired'

interface ProposalRow {
    id: string
    date: string
    jobTitle: string
    connects: number
    boosted: boolean
    autoBoosted?: boolean
    boostedBid?: number
    order: number | null
    status: ProposalStatus
    coverLetter: string
    responseTime: string
    profile: string
    hourlyRate: string
    rateIncrease: string
    biddingTemplate: string
}

// ---------------------------------------------------------------------------
// Sample data — mirrors the attachment so the prototype reads true
// ---------------------------------------------------------------------------

const PROPOSALS: ProposalRow[] = [
    {
        id: 'p1',
        date: 'Apr 19 at 6:19 PM',
        jobTitle: 'Framer Technical Cleanup for Live Website (No Redesign)',
        connects: 16,
        boosted: true,
        boostedBid: 3,
        order: null,
        status: 'Viewed',
        coverLetter:
            "Hi, I'd be a strong fit for this project because this is exactly the kind of Framer work I do best: improving live sites without disrupting what's already working. I understand you're not looking for a redesign or rebuild — you want a technical review, structural cleanup, and a more production-ready Framer project while preserving the current visual experience. That's the right move. What I'd review: - Framer project structure / page organization - Components, variants, and unnecessary…",
        responseTime: 'in 12 minutes',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
    {
        id: 'p2',
        date: 'Apr 19 at 6:22 AM',
        jobTitle: 'Hero Section Redesign Event Discovery Platform',
        connects: 16,
        boosted: true,
        boostedBid: 3,
        order: null,
        status: 'Viewed',
        coverLetter:
            "Hi, thanks for sharing the event discovery platform project. I'd focus the hero on a single scroll-stopping visual, a concise value-prop headline, and one high-intent CTA — the goal being to make the 'what + why now' readable inside two seconds. I'll align the hero with your existing brand system and keep performance clean across breakpoints.",
        responseTime: 'in 27 minutes',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
    {
        id: 'p3',
        date: 'Apr 17 at 5:44 PM',
        jobTitle: 'Figma to Framer Website Development Expert Needed',
        connects: 13,
        boosted: true,
        boostedBid: 3,
        order: 3,
        status: 'Viewed',
        coverLetter:
            "Hi, I specialise in converting Figma designs into pixel-perfect, production-ready Framer sites. I'll translate your components into reusable Framer variants, set up smart breakpoints that match the design intent, and make sure animations feel intentional rather than decorative. Happy to share a short Loom walkthrough of a similar project I shipped last month.",
        responseTime: 'in 48 minutes',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
    {
        id: 'p4',
        date: 'Apr 17 at 4:53 PM',
        jobTitle: 'Framer Developer Needed for Quick Website Edits (UI/UX Focus)',
        connects: 10,
        boosted: true,
        autoBoosted: true,
        boostedBid: 3,
        order: 2,
        status: 'Viewed',
        coverLetter:
            "Hi, small focused edits are my sweet spot — I can typically scope, execute and deliver polished UI/UX changes inside Framer within a single engagement window. Share the site URL or a Loom of the edits you have in mind and I'll come back with an exact scope + timeline.",
        responseTime: 'in 4 hours',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
    {
        id: 'p5',
        date: 'Apr 16 at 7:57 PM',
        jobTitle: 'Looking for a Framer Expert to work on a existing website',
        connects: 10,
        boosted: true,
        autoBoosted: true,
        boostedBid: 3,
        order: 4,
        status: 'Sent',
        coverLetter:
            "Hi, happy to jump into your existing Framer project — I'll audit the current structure, identify quick wins, and handle the changes without disturbing what's already working. I keep commits scoped and always leave the project cleaner than I found it.",
        responseTime: '—',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
    {
        id: 'p6',
        date: 'Apr 16 at 12:09 PM',
        jobTitle: 'Seeking Talented Designer (Finance & Investment Firm)',
        connects: 10,
        boosted: false,
        order: 5,
        status: 'Viewed',
        coverLetter:
            "Hi, I design for fintech and investment teams and bring a restrained, credibility-first visual system — exactly what serious investor audiences respond to. Happy to share a tailored sample from a similar RIA engagement on a quick call.",
        responseTime: 'in 2 days',
        profile: 'General profile',
        hourlyRate: '$25.0/hr',
        rateIncrease: 'None',
        biddingTemplate: 'N/A',
    },
]

// ---------------------------------------------------------------------------
// Shared UI — small dropdown, toggle, avatar. Kept local so this tab is
// self-contained and can evolve independently from the Overview.
// ---------------------------------------------------------------------------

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
    leadingIcon,
}: {
    value: T
    options: SelectOption<T>[]
    onChange: (id: T) => void
    ariaLabel: string
    menuWidth?: number
    leadingIcon?: React.ReactNode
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
            <button
                type="button"
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-300 transition-colors text-sm text-gray-700 whitespace-nowrap"
            >
                {leadingIcon ? (
                    <span className="inline-flex items-center">{leadingIcon}</span>
                ) : current?.Icon ? (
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

function AvatarCircle({ initials }: { initials: string }) {
    return (
        <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-[11px] font-semibold shrink-0"
            style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
            }}
        >
            {initials}
        </span>
    )
}

// ---------------------------------------------------------------------------
// Status pill
// ---------------------------------------------------------------------------

function StatusPill({ status }: { status: ProposalStatus }) {
    // Matches the attachment: Sent = neutral gray, Viewed = soft green,
    // with additional tokens for Replied/Hired so status filter values are
    // always represented visually.
    const styles: Record<ProposalStatus, { bg: string; text: string }> = {
        Sent: { bg: '#F3F4F6', text: '#4B5563' },
        Viewed: { bg: '#DCFCE7', text: '#166534' },
        Replied: { bg: '#DBEAFE', text: '#1D4ED8' },
        Hired: { bg: '#CCFBF1', text: '#115E59' },
    }
    const s = styles[status]
    return (
        <span
            className="inline-flex items-center justify-center px-3 py-0.5 text-xs font-medium rounded-full"
            style={{
                background: s.bg,
                color: s.text,
                minWidth: 64,
            }}
        >
            {status}
        </span>
    )
}

// ---------------------------------------------------------------------------
// Table (header + row + expanded content)
// ---------------------------------------------------------------------------

// Column template — kept in one place so the header and row stay aligned
// pixel-for-pixel regardless of content length.
const GRID_TEMPLATE = '170px minmax(0, 1fr) 96px 88px 104px 40px'

function TableHeader() {
    return (
        <div
            className="grid items-center px-5 py-3 text-xs font-semibold text-gray-700 border-b border-gray-200"
            style={{ gridTemplateColumns: GRID_TEMPLATE }}
        >
            <span>Date</span>
            <span>Job Title</span>
            <span className="text-right">Connects</span>
            <span className="inline-flex items-center justify-end gap-1">
                Order
                <Info size={11} className="text-gray-400" />
            </span>
            <span>Status</span>
            <span aria-hidden />
        </div>
    )
}

function OrderBadge({ order }: { order: number | null }) {
    if (order === null) {
        return <span className="text-sm text-gray-400">N/A</span>
    }
    return (
        <span
            className="inline-flex items-center justify-center w-7 h-6 text-xs font-semibold rounded-md"
            style={{
                background: '#FFEDD5',
                color: '#9A3412',
            }}
        >
            {order}
        </span>
    )
}

function ExpandedContent({ row }: { row: ProposalRow }) {
    return (
        <div
            className="grid gap-x-10 gap-y-6 px-6 py-6"
            style={{
                background: '#F8FAFC',
                borderTop: '1px solid #E5E7EB',
                // Inline template so Tailwind JIT doesn't need to resolve an
                // arbitrary value — 2-column on wide viewports, single stack on
                // narrow ones (handled via the media query fallback below).
                gridTemplateColumns: 'minmax(0, 1fr) 340px',
            }}
        >
            {/* Left column — cover letter */}
            <div className="flex flex-col gap-4 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900">Cover Letter</h4>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                    {row.coverLetter}
                </p>
                <button
                    type="button"
                    className="self-start inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-400 hover:bg-gray-50 transition-colors"
                >
                    View Proposal on Upwork
                    <ExternalLink size={13} className="text-gray-500" />
                </button>
                <p className="text-sm text-gray-500">
                    Bidding Template:{' '}
                    <span className="font-semibold text-gray-700">{row.biddingTemplate}</span>
                </p>
            </div>

            {/* Right column — metadata */}
            <div className="flex flex-col gap-3 min-w-0">
                <h4 className="text-sm font-semibold text-gray-900">Proposal Details</h4>

                <div className="text-sm text-gray-700 leading-relaxed">
                    <span className="text-gray-500">Connects spent:</span>{' '}
                    <span className="font-semibold text-gray-900">{row.connects}</span>
                    {row.boosted && (
                        <span className="inline-flex items-center gap-1 ml-2 align-middle">
                            <Zap
                                size={13}
                                className="text-blue-500"
                                style={{ fill: '#3B82F6' }}
                            />
                            <span className="text-gray-700">
                                Boosted{' '}
                                <span className="text-gray-500">
                                    (bid is set to {row.boostedBid} connects)
                                </span>
                            </span>
                        </span>
                    )}
                </div>

                <div className="text-sm text-gray-700 inline-flex items-center flex-wrap gap-x-1">
                    <span className="text-gray-500">Response time:</span>{' '}
                    <span className="font-semibold text-gray-900">{row.responseTime}</span>
                    <span
                        className="inline-flex items-center justify-center rounded-full"
                        style={{
                            width: 14,
                            height: 14,
                            background: '#1F2937',
                            color: '#FFFFFF',
                            marginLeft: 2,
                        }}
                        aria-label="More info"
                    >
                        <Info size={9} />
                    </span>
                </div>

                <div className="text-sm text-gray-700">
                    <span className="text-gray-500">Profile:</span>{' '}
                    <span className="font-semibold text-gray-900">{row.profile}</span>
                </div>

                <div className="text-sm text-gray-700">
                    <span className="text-gray-500">Hourly rate:</span>{' '}
                    <span className="font-semibold text-gray-900">{row.hourlyRate}</span>
                </div>

                <div className="text-sm text-gray-700">
                    <span className="text-gray-500">Rate increase:</span>{' '}
                    <span className="font-semibold text-gray-900">{row.rateIncrease}</span>
                </div>
            </div>
        </div>
    )
}

function TableRow({
    row,
    isExpanded,
    onToggle,
}: {
    row: ProposalRow
    isExpanded: boolean
    onToggle: (id: string) => void
}) {
    return (
        <div className="border-b border-gray-200 last:border-b-0">
            <button
                type="button"
                onClick={() => onToggle(row.id)}
                aria-expanded={isExpanded}
                aria-controls={`proposal-detail-${row.id}`}
                className="w-full grid items-center px-5 py-3.5 text-left hover:bg-gray-50/70 focus:outline-none focus-visible:bg-gray-50 transition-colors"
                style={{ gridTemplateColumns: GRID_TEMPLATE }}
            >
                <span className="text-sm text-gray-700">{row.date}</span>

                <span className="text-sm text-gray-900 inline-flex items-center gap-2 min-w-0">
                    <FileText size={14} className="text-gray-400 shrink-0" />
                    <span className="truncate">{row.jobTitle}</span>
                </span>

                <span className="text-sm text-gray-900 font-medium inline-flex items-center justify-end gap-1.5">
                    {row.connects}
                    {row.boosted && (
                        <Zap
                            size={13}
                            className="text-blue-500 shrink-0"
                            style={{ fill: '#3B82F6' }}
                        />
                    )}
                    {row.autoBoosted && (
                        <History size={13} className="text-gray-400 shrink-0" />
                    )}
                </span>

                <span className="inline-flex items-center justify-end">
                    <OrderBadge order={row.order} />
                </span>

                <span className="inline-flex items-center">
                    <StatusPill status={row.status} />
                </span>

                <span className="inline-flex items-center justify-center">
                    <ChevronDown
                        size={16}
                        className={`text-gray-400 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                        }`}
                    />
                </span>
            </button>

            {/* Smooth height transition using the modern grid-template-rows
                technique so the accordion animates between content heights
                without needing an explicit pixel max-height. */}
            <div
                id={`proposal-detail-${row.id}`}
                className="grid transition-[grid-template-rows] duration-300 ease-out"
                style={{
                    gridTemplateRows: isExpanded ? '1fr' : '0fr',
                }}
                aria-hidden={!isExpanded}
            >
                <div className="overflow-hidden">
                    <ExpandedContent row={row} />
                </div>
            </div>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function ProposalsTab() {
    const { templates } = useTemplateStore()

    // Filter state. `source` defaults to 'template' because the attachment
    // shows the template-mode secondary dropdown expanded; in a real routing
    // system this would be parsed from a query param.
    const [source, setSource] = useState<ProposalSource>('template')
    const [template, setTemplate] = useState<TemplateId>('all')
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')

    // Expanded rows — Set so multiple rows can stay open simultaneously.
    // Starts with the first row expanded to match the attachment.
    const [expandedRows, setExpandedRows] = useState<Set<string>>(
        () => new Set(['p1']),
    )

    const showTemplateFilter = source === 'template'

    // Self-heal if the template pinned in the filter is deleted in the Generator.
    useEffect(() => {
        if (template !== 'all' && !templates.some((t) => t.id === template)) {
            setTemplate('all')
        }
    }, [templates, template])

    const toggleRow = (id: string) => {
        setExpandedRows((prev) => {
            const next = new Set(prev)
            if (next.has(id)) next.delete(id)
            else next.add(id)
            return next
        })
    }

    const sourceOptions = useMemo<SelectOption<ProposalSource>[]>(
        () => [
            { id: 'all', label: 'All proposals' },
            { id: 'template', label: 'By Proposal Template', Icon: Sparkles },
        ],
        [],
    )

    // Built from the live TemplateStore — aggregate row shows the count so the
    // label updates as soon as templates are added in the Proposal Generator.
    const templateOptions = useMemo<SelectOption<TemplateId>[]>(() => {
        const aggregate: SelectOption<TemplateId> = {
            id: 'all',
            label: `All templates (${templates.length})`,
        }
        const perTemplate: SelectOption<TemplateId>[] = templates.map((t) => ({
            id: t.id,
            label: t.title?.trim() || 'Untitled template',
            Icon: FileText,
        }))
        return [aggregate, ...perTemplate]
    }, [templates])

    const statusOptions = useMemo<SelectOption<StatusFilter>[]>(
        () => [
            { id: 'all', label: 'All statuses' },
            { id: 'sent', label: 'Sent' },
            { id: 'viewed', label: 'Viewed' },
            { id: 'replied', label: 'Replied' },
            { id: 'hired', label: 'Hired' },
        ],
        [],
    )

    // Client-side filtering. In production this query would hit the API with
    // the status param; keeping it local here keeps the prototype responsive.
    const visibleProposals = useMemo(() => {
        if (statusFilter === 'all') return PROPOSALS
        return PROPOSALS.filter((p) => p.status.toLowerCase() === statusFilter)
    }, [statusFilter])

    const handleSourceChange = (next: ProposalSource) => {
        setSource(next)
        // When leaving template mode, reset the specific-template selection so
        // the user doesn't come back to a stale id.
        if (next === 'all') setTemplate('all')
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Filter bar */}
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
                        onChange={handleSourceChange}
                        options={sourceOptions}
                        menuWidth={220}
                    />

                    {/* Conditional secondary dropdown — animates width + opacity so
                        the row doesn't visually jump when it appears / disappears. */}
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
                            onChange={setTemplate}
                            options={templateOptions}
                            menuWidth={220}
                        />
                    </div>

                    <SelectDropdown<StatusFilter>
                        ariaLabel="Proposal status"
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={statusOptions}
                        menuWidth={180}
                    />

                    <button
                        type="button"
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:border-gray-300 transition-colors text-sm text-gray-700 whitespace-nowrap"
                    >
                        <Download size={14} className="text-gray-500" />
                        Export to CSV
                    </button>
                </div>

                {/* Right group — last sync only; the date picker lives in the
                    sub-nav row so this stays focused on meta info. */}
                <div className="flex items-center gap-3 flex-wrap">
                    <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <RefreshCcw size={12} />
                        Last sync: 16 minutes ago
                        <Info size={12} className="text-gray-300" />
                    </button>
                </div>
            </div>

            {/* Accordion table */}
            <div
                className="bg-white border border-gray-200 rounded-xl overflow-hidden"
                style={{
                    boxShadow:
                        '0 1px 2px rgba(15,23,42,0.04), 0 1px 3px rgba(15,23,42,0.03)',
                }}
            >
                <TableHeader />
                <div>
                    {visibleProposals.length === 0 ? (
                        <div className="px-5 py-12 text-center text-sm text-gray-500">
                            No proposals match the current filter.
                        </div>
                    ) : (
                        visibleProposals.map((row) => (
                            <TableRow
                                key={row.id}
                                row={row}
                                isExpanded={expandedRows.has(row.id)}
                                onToggle={toggleRow}
                            />
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
