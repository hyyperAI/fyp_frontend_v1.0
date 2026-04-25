import React, { useMemo, useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTemplateStore, type ProposalTemplate } from './TemplateStore.tsx'

// --- Icons (inline SVGs to match the style used elsewhere in the codebase) ---

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
)

const BarChartIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="20" x2="12" y2="10" />
        <line x1="18" y1="20" x2="18" y2="4" />
        <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
)

const PencilIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
)

const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
)

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
)

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
)

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <polyline points="12 7 12 12 15 14" />
    </svg>
)

const DollarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
)

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
)

// --- Helpers for rendering card data ---

function formatHourlyRate(rate: string): string {
    const n = Number(rate)
    if (!rate || Number.isNaN(n) || n <= 0) return '—'
    return `$${n.toFixed(2)}/hr`
}

function formatFixedPriceTerms(tpl: ProposalTemplate): string {
    if (tpl.priceMode === 'fixed') {
        const n = Number(tpl.projectPrice)
        if (!tpl.projectPrice || Number.isNaN(n) || n <= 0) return 'Fixed Project Price'
        return `Fixed Project Price · $${n.toFixed(2)}`
    }
    const pct = tpl.bidPercentage || '100'
    return `By Job Terms · ${pct}%`
}

// --- Deletion confirmation state ---
interface PendingDelete {
    id: string
    title: string
}

function ProposalTemplatesListPage() {
    const navigate = useNavigate()
    const { templates, isLoading, error, deleteTemplate, duplicateTemplate, createProposal } = useTemplateStore()
    const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)

    const sorted = useMemo(
        () =>
            [...templates].sort((a, b) =>
                b.updatedAt.localeCompare(a.updatedAt),
            ),
        [templates],
    )

    if (isLoading) {
        return (
            <main className="flex-1 flex flex-col items-center justify-center" style={{ backgroundColor: '#F8FAFC' }}>
                <div className="flex items-center gap-3 text-gray-600">
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-sm">Loading templates...</span>
                </div>
            </main>
        )
    }

    const handleCreateNew = async () => {
        try {
            const newProposal = await createProposal()
            navigate(`/proposal-generator/${newProposal.id}`)
        } catch (error) {
            console.error('Failed to create proposal:', error)
        }
    }

    return (
        <main className="flex-1 flex flex-col" style={{ backgroundColor: '#F8FAFC' }}>
            <div
                className="w-full py-8"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-semibold text-gray-900">
                            Proposal Templates
                        </h1>
                        {error && (
                            <span className="px-2.5 py-1 text-xs font-medium text-yellow-700 bg-yellow-50 border border-yellow-200 rounded-full">
                                {error}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleCreateNew}
                            className="flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium transition-colors rounded-lg border"
                            style={{
                                color: '#2563EB',
                                backgroundColor: '#EFF6FF',
                                borderColor: '#BFDBFE',
                            }}
                        >
                            <PlusIcon />
                            New Template
                        </button>
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {sorted.map((tpl) => (
                        <TemplateCard
                            key={tpl.id}
                            template={tpl}
                            onEdit={() =>
                                navigate(`/proposal-generator/${tpl.id}`)
                            }
                            onDuplicate={() => duplicateTemplate(tpl.id)}
                            onDelete={() =>
                                setPendingDelete({ id: tpl.id, title: tpl.title })
                            }
                        />
                    ))}
                </div>
            </div>

            {pendingDelete && (
                <DeleteConfirmDialog
                    title={pendingDelete.title}
                    onCancel={() => setPendingDelete(null)}
                    onConfirm={() => {
                        deleteTemplate(pendingDelete.id)
                        setPendingDelete(null)
                    }}
                />
            )}
        </main>
    )
}

// --- Template card ---

interface TemplateCardProps {
    template: ProposalTemplate
    onEdit: () => void
    onDuplicate: () => void
    onDelete: () => void
}

function TemplateCard({ template, onEdit, onDuplicate, onDelete }: TemplateCardProps) {
    const hasProfile = !!template.profileName
    const profileName = template.profileName ?? 'No profile selected'
    const profileSubtitle = template.profileSubtitle ?? ''

    return (
        <div
            className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col gap-3 hover:border-gray-300 transition-colors"
        >
            {/* Header row */}
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-gray-900 truncate">
                        {template.title || 'Untitled template'}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Created by {template.createdBy}
                    </p>
                </div>
                <div className="flex items-center gap-1 shrink-0 text-gray-400">
                    <CardIconButton label="Edit template" onClick={onEdit}>
                        <PencilIcon />
                    </CardIconButton>
                    <CardIconButton label="Duplicate template" onClick={onDuplicate}>
                        <CopyIcon />
                    </CardIconButton>
                    <CardIconButton label="Delete template" onClick={onDelete}>
                        <TrashIcon />
                    </CardIconButton>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-col gap-2">
                <div className="flex items-start gap-2">
                    <span className="text-gray-400 mt-0.5">
                        <UserIcon />
                    </span>
                    <div className="min-w-0">
                        <div className={`text-sm ${hasProfile ? 'font-semibold text-gray-900' : 'text-gray-500'} truncate`}>
                            {profileName}
                        </div>
                        {profileSubtitle && (
                            <div className="text-xs text-gray-500 truncate">
                                {profileSubtitle}
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-gray-400">
                        <ClockIcon />
                    </span>
                    <span className="text-sm font-semibold text-gray-900">
                        {formatHourlyRate(template.hourlyRate)}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-gray-400">
                        <DollarIcon />
                    </span>
                    <span className="text-sm text-gray-700">
                        {formatFixedPriceTerms(template)}
                    </span>
                </div>
            </div>

            {/* Footer pills */}
            <div className="flex items-center flex-wrap gap-1.5 pt-1">
                {template.hasAIInstructions && (
                    <StatusPill>
                        <span className="flex items-center gap-1" style={{ color: '#059669' }}>
                            <CheckIcon />
                        </span>
                        AI Instructions
                    </StatusPill>
                )}
                <StatusPill>AI model: {template.selectedModelName}</StatusPill>
                <StatusPill>Filter: {template.filterName}</StatusPill>
            </div>
        </div>
    )
}

function CardIconButton({
    children,
    label,
    onClick,
}: {
    children: React.ReactNode
    label: string
    onClick: () => void
}) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            className="p-1.5 rounded-md hover:bg-gray-100 hover:text-gray-700 transition-colors"
        >
            {children}
        </button>
    )
}

function StatusPill({ children }: { children: React.ReactNode }) {
    return (
        <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium text-gray-700 bg-white"
            style={{ borderColor: '#E5E7EB' }}
        >
            {children}
        </span>
    )
}

// --- Delete confirmation ---

function DeleteConfirmDialog({
    title,
    onCancel,
    onConfirm,
}: {
    title: string
    onCancel: () => void
    onConfirm: () => void
}) {
    const dialogRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onCancel()
        }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onCancel])

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onCancel()
            }}
        >
            <div
                ref={dialogRef}
                className="w-full max-w-md bg-white rounded-xl shadow-xl p-6"
            >
                <h3 className="text-base font-semibold text-gray-900 mb-2">
                    Delete template?
                </h3>
                <p className="text-sm text-gray-600">
                    Are you sure you want to delete{' '}
                    <span className="font-semibold text-gray-900">"{title}"</span>? This
                    action cannot be undone.
                </p>
                <div className="flex items-center justify-end gap-2 mt-6">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="px-4 py-1.5 text-sm font-medium text-white rounded-lg transition-colors"
                        style={{ backgroundColor: '#DC2626' }}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ProposalTemplatesListPage
