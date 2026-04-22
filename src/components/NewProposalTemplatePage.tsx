import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'sonner'
import { useUpworkStore } from './UpworkStore.tsx'
import { useFilterStore, type SavedFilter } from './FilterStore.tsx'
import type { UpworkProfile } from './settings/upwork/data.ts'
import {
    useTemplateStore,
    generateTemplateId,
    type ProposalTemplate,
} from './TemplateStore.tsx'
import PreviewProposalSidebar from './PreviewProposalSidebar.tsx'

// --- Icons (kept inline and simple to match the rest of the codebase) ---

const ArrowLeftIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12" />
        <polyline points="12 19 5 12 12 5" />
    </svg>
)

const PencilIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
)

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
    </svg>
)

const EyeOffIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
)

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
)

const DollarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
)

const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
    </svg>
)

const SlidersIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="21" x2="4" y2="14" />
        <line x1="4" y1="10" x2="4" y2="3" />
        <line x1="12" y1="21" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12" y2="3" />
        <line x1="20" y1="21" x2="20" y2="16" />
        <line x1="20" y1="12" x2="20" y2="3" />
        <line x1="1" y1="14" x2="7" y2="14" />
        <line x1="9" y1="8" x2="15" y2="8" />
        <line x1="17" y1="16" x2="23" y2="16" />
    </svg>
)

const GearIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </svg>
)

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
    </svg>
)

// Red exclamation badge shown beside nav items whose required fields
// aren't filled. Keeps the sidebar visually in sync with validation.
const ErrorBadgeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" fill="#EF4444" />
        <line x1="12" y1="7" x2="12" y2="13" stroke="#FFFFFF" strokeWidth="2.25" strokeLinecap="round" />
        <circle cx="12" cy="16.5" r="1.1" fill="#FFFFFF" />
    </svg>
)

// Clock-with-dollar used in the Hourly Rate card header icon tile.
const ClockDollarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M14 9.5c-.5-.8-1.4-1.3-2.3-1.3-1.3 0-2.3.9-2.3 2 0 1.1 1 1.7 2.3 2 1.3.3 2.3.9 2.3 2 0 1.1-1 2-2.3 2-1 0-1.9-.5-2.3-1.3" />
        <line x1="12" y1="7" x2="12" y2="8.2" />
        <line x1="12" y1="15.8" x2="12" y2="17" />
    </svg>
)

// Dollar sign used in the Fixed Price card header icon tile.
const FixedPriceIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="3" x2="12" y2="21" />
        <path d="M16 6.5c-.8-1.2-2.1-2-3.8-2-2.2 0-3.9 1.3-3.9 3.1 0 1.7 1.5 2.7 3.9 3.2 2.4.5 3.9 1.5 3.9 3.2 0 1.8-1.7 3.1-3.9 3.1-1.7 0-3-.8-3.8-2" />
    </svg>
)

// --- Navigation model ---

type SectionId = 'proposal-sender' | 'job-terms' | 'ai-writer' | 'ai-settings'

interface NavItem {
    id: SectionId
    label: string
    icon: React.ReactNode
}

interface NavGroup {
    title: string
    items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
    {
        title: 'General',
        items: [
            { id: 'proposal-sender', label: 'Proposal Sender', icon: <UserIcon /> },
            { id: 'job-terms', label: 'Job Terms', icon: <DollarIcon /> },
            { id: 'ai-writer', label: 'AI Writer', icon: <SparklesIcon /> },
        ],
    },
    {
        title: 'Advanced',
        items: [
            { id: 'ai-settings', label: 'AI Settings', icon: <SlidersIcon /> },
        ],
    },
]

// Ordered list of sections for Back/Next traversal.
const SECTION_ORDER: SectionId[] = ['proposal-sender', 'job-terms', 'ai-writer', 'ai-settings']

// --- Template state model ---
//
// In production this entire object would be keyed off a template_ID and
// persisted server-side; for the prototype we just hold it in local state
// so the Job Terms validation and the sidebar error badges stay in sync.
type PriceMode = 'fixed' | 'by-job-terms'

interface TemplateState {
    // Proposal Sender
    selectedProfileId: string | null
    selectedFilterId: string | null
    // Job Terms — Hourly Rate
    hourlyRate: string
    rateIncreaseFrequency: string
    // Job Terms — Fixed Price
    priceMode: PriceMode
    projectPrice: string
    useHigherOfBoth: boolean
    minBudget: string
    bidPercentage: string
    // AI Writer
    aiPrompt: string
    clientQuestionsEnabled: boolean
    clientQuestionsPrompt: string
    targetedAnswers: TargetedAnswer[]
    additionalContextEnabled: boolean
    additionalContext: string
    templateStructureEnabled: boolean
    templateStructureContent: string
    abTestingEnabled: boolean
    // AI Settings
    selectedModelId: string
    temperature: number
}

interface TargetedAnswer {
    id: string
    question: string
    answer: string
}

const INITIAL_TEMPLATE: TemplateState = {
    selectedProfileId: null,
    selectedFilterId: null,
    hourlyRate: '',
    rateIncreaseFrequency: 'Never',
    priceMode: 'fixed',
    projectPrice: '',
    useHigherOfBoth: false,
    minBudget: '',
    bidPercentage: '100',
    aiPrompt: '',
    clientQuestionsEnabled: false,
    clientQuestionsPrompt: '',
    targetedAnswers: [],
    additionalContextEnabled: false,
    additionalContext: '',
    templateStructureEnabled: false,
    templateStructureContent: '',
    abTestingEnabled: false,
    selectedModelId: 'default',
    temperature: 1,
}

// Section-level validation. The sidebar error badges and the Next button
// read off this single source of truth.
function isSectionInvalid(section: SectionId, t: TemplateState): boolean {
    switch (section) {
        case 'proposal-sender':
            return !t.selectedProfileId
        case 'job-terms': {
            const hourlyInvalid = !t.hourlyRate || Number(t.hourlyRate) <= 0
            const fixedInvalid =
                t.priceMode === 'fixed' && (!t.projectPrice || Number(t.projectPrice) <= 0)
            return hourlyInvalid || fixedInvalid
        }
        case 'ai-writer':
            return !t.aiPrompt.trim()
        case 'ai-settings':
            return false
    }
}

// --- Main Component ---

function NewProposalTemplatePage() {
    const navigate = useNavigate()
    const location = useLocation()
    const { connection } = useUpworkStore()
    const { filters } = useFilterStore()
    const { saveTemplate, getTemplate } = useTemplateStore()

    // If ?id=... is present, we're editing an existing template; otherwise a
    // fresh one is being created. We capture the id once on mount so a re-save
    // keeps updating the same record.
    const editingId = useMemo(() => {
        const params = new URLSearchParams(location.search)
        return params.get('id')
    }, [location.search])

    const [templateId] = useState<string>(() => editingId ?? generateTemplateId())
    const [activeSection, setActiveSection] = useState<SectionId>('proposal-sender')
    const [isEditingTitle, setIsEditingTitle] = useState(false)
    // Preview sidebar toggle — the button in the header flips this.
    const [isPreviewOpen, setIsPreviewOpen] = useState(false)

    // Load the existing record (if any) so editing an existing template
    // rehydrates the form.
    const existing = editingId ? getTemplate(editingId) : null

    const [title, setTitle] = useState<string>(
        existing?.title ?? 'New proposal template',
    )
    const [template, setTemplate] = useState<TemplateState>(() => {
        if (!existing) return INITIAL_TEMPLATE
        return {
            selectedProfileId: existing.selectedProfileId,
            selectedFilterId: existing.selectedFilterId ?? null,
            hourlyRate: existing.hourlyRate,
            rateIncreaseFrequency: existing.rateIncreaseFrequency,
            priceMode: existing.priceMode,
            projectPrice: existing.projectPrice,
            useHigherOfBoth: existing.useHigherOfBoth,
            minBudget: existing.minBudget,
            bidPercentage: existing.bidPercentage,
            aiPrompt: existing.aiPrompt,
            clientQuestionsEnabled: false,
            clientQuestionsPrompt: '',
            targetedAnswers: [],
            additionalContextEnabled: false,
            additionalContext: '',
            templateStructureEnabled: false,
            templateStructureContent: '',
            abTestingEnabled: false,
            selectedModelId: existing.selectedModelId,
            temperature: existing.temperature,
        }
    })

    // Track whether the form is "dirty" so Back-to-list can warn on unsaved changes.
    const initialSerialized = useRef<string>(JSON.stringify({ title, template }))
    const isDirty = JSON.stringify({ title, template }) !== initialSerialized.current

    const goToSection = (offset: number) => {
        const idx = SECTION_ORDER.indexOf(activeSection)
        const next = SECTION_ORDER[idx + offset]
        if (next) setActiveSection(next)
    }

    const canGoBack = SECTION_ORDER.indexOf(activeSection) > 0
    const canGoNext = SECTION_ORDER.indexOf(activeSection) < SECTION_ORDER.length - 1

    // --- Save & Cancel handlers ---

    const firstInvalidSection = SECTION_ORDER.find((s) => isSectionInvalid(s, template))

    const handleSave = () => {
        if (firstInvalidSection) {
            // Jump the user to the first broken section and surface the
            // error badges — the block itself happens naturally because
            // we return before calling saveTemplate().
            setActiveSection(firstInvalidSection)
            toast.error('Please complete required fields before saving.')
            return
        }

        const profile = connection.profile
        const selectedFilter =
            filters.find((f) => f.id === template.selectedFilterId) ?? null
        const record: ProposalTemplate = {
            id: templateId,
            title: title.trim() || 'Untitled template',
            createdBy: existing?.createdBy ?? 'asheleytolm',
            createdAt: existing?.createdAt ?? new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            selectedProfileId: template.selectedProfileId,
            profileName: profile?.name ?? null,
            profileSubtitle: profile ? 'General profile' : null,
            hourlyRate: template.hourlyRate,
            rateIncreaseFrequency: template.rateIncreaseFrequency,
            priceMode: template.priceMode,
            projectPrice: template.projectPrice,
            useHigherOfBoth: template.useHigherOfBoth,
            minBudget: template.minBudget,
            bidPercentage: template.bidPercentage,
            aiPrompt: template.aiPrompt,
            hasAIInstructions: !!template.aiPrompt.trim(),
            selectedModelId: template.selectedModelId,
            selectedModelName:
                MODEL_OPTIONS.find((m) => m.id === template.selectedModelId)?.name ?? 'Default',
            temperature: template.temperature,
            selectedFilterId: template.selectedFilterId,
            filterName: selectedFilter?.name ?? 'Untitled',
        }

        saveTemplate(record)
        toast.success('Template saved successfully')
        navigate('/proposal-generator')
    }

    const handleCancel = () => {
        if (isDirty) {
            const ok = window.confirm(
                'You have unsaved changes. Leave without saving?',
            )
            if (!ok) return
        }
        navigate('/proposal-generator')
    }


    return (
        <main className="flex-1 flex flex-col bg-white min-h-0 overflow-hidden">
            {/* Header */}
            <div
                className="flex items-center justify-between px-6 py-3 border-b border-gray-200"
                style={{ backgroundColor: '#F4F7FE' }}
            >
                <div className="flex items-center gap-4">
                    <button
                        type="button"
                        onClick={handleCancel}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
                    >
                        <ArrowLeftIcon />
                        Back to list
                    </button>

                    <div className="flex items-center gap-2">
                        {isEditingTitle ? (
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                onBlur={() => setIsEditingTitle(false)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === 'Escape') {
                                        setIsEditingTitle(false)
                                    }
                                }}
                                autoFocus
                                className="text-base font-semibold text-gray-900 bg-white border border-blue-400 rounded-md px-2 py-0.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        ) : (
                            <h1 className="text-base font-semibold text-gray-900">
                                {title}
                            </h1>
                        )}
                        <button
                            type="button"
                            onClick={() => setIsEditingTitle(true)}
                            className="p-1 text-gray-500 hover:text-blue-600 hover:bg-gray-100 rounded transition-colors"
                            aria-label="Edit title"
                        >
                            <PencilIcon />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsPreviewOpen((v) => !v)}
                        className="flex items-center gap-1.5 px-4 py-1.5 text-sm font-medium text-blue-600 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-colors"
                        aria-pressed={isPreviewOpen}
                    >
                        {isPreviewOpen ? <EyeOffIcon /> : <EyeIcon />}
                        {isPreviewOpen ? 'Hide job preview' : 'Test template with real jobs'}
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        className="px-5 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                    >
                        Save
                    </button>
                </div>
            </div>

            {/* Body */}
            <div className="flex flex-1 min-h-0">
                {/* Sidebar */}
                <aside className="w-64 shrink-0 px-4 py-6 border-r border-gray-100">
                    {NAV_GROUPS.map((group, groupIndex) => (
                        <div key={group.title} className={groupIndex > 0 ? 'mt-8' : ''}>
                            <div className="text-xs font-medium text-gray-500 px-1 mb-3">
                                {group.title}
                            </div>
                            <nav className="flex flex-col gap-2">
                                {group.items.map((item) => {
                                    const isActive = activeSection === item.id
                                    const showError = isSectionInvalid(item.id, template)
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => setActiveSection(item.id)}
                                            className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg border transition-colors text-left ${
                                                isActive
                                                    ? 'bg-blue-50 border-blue-200 text-blue-600 font-medium'
                                                    : 'bg-white border-gray-200 text-gray-800 hover:bg-gray-50 hover:border-gray-300'
                                            }`}
                                        >
                                            <span className={isActive ? 'text-blue-600' : 'text-gray-500'}>
                                                {item.icon}
                                            </span>
                                            <span className="flex-1">{item.label}</span>
                                            {showError && (
                                                <span aria-label="Required fields incomplete" title="Required fields incomplete">
                                                    <ErrorBadgeIcon />
                                                </span>
                                            )}
                                        </button>
                                    )
                                })}
                            </nav>
                        </div>
                    ))}
                </aside>

                {/* Main content */}
                <div className="flex-1 min-w-0 px-10 py-8 overflow-y-auto">
                    {activeSection === 'proposal-sender' && (
                        <ProposalSenderSection
                            template={template}
                            setTemplate={setTemplate}
                            onBack={canGoBack ? () => goToSection(-1) : undefined}
                            onNext={canGoNext ? () => goToSection(1) : undefined}
                        />
                    )}
                    {activeSection === 'job-terms' && (
                        <JobTermsSection
                            template={template}
                            setTemplate={setTemplate}
                            onBack={canGoBack ? () => goToSection(-1) : undefined}
                            onNext={canGoNext ? () => goToSection(1) : undefined}
                        />
                    )}
                    {activeSection === 'ai-writer' && (
                        <AIWriterSection
                            template={template}
                            setTemplate={setTemplate}
                            onBack={canGoBack ? () => goToSection(-1) : undefined}
                            onNext={canGoNext ? () => goToSection(1) : undefined}
                            isPreviewOpen={isPreviewOpen}
                            onTogglePreview={() => setIsPreviewOpen((v) => !v)}
                        />
                    )}
                    {activeSection === 'ai-settings' && (
                        <AISettingsSection
                            template={template}
                            setTemplate={setTemplate}
                            onBack={canGoBack ? () => goToSection(-1) : undefined}
                            onNext={canGoNext ? () => goToSection(1) : undefined}
                            onSave={handleSave}
                        />
                    )}
                </div>

                {/* Right-aligned Preview Proposal sidebar.
                    Receives the current AI configuration so the Proposal
                    Preview modal can send { jobDetails, templateSettings }
                    to the backend when the user clicks "Generate Proposal"
                    on a real job card. */}
                {isPreviewOpen && (
                    <PreviewProposalSidebar
                        onClose={() => setIsPreviewOpen(false)}
                        templateSettings={{
                            aiInstructions: template.aiPrompt,
                            modelId: template.selectedModelId,
                            modelName:
                                MODEL_OPTIONS.find(
                                    (m) => m.id === template.selectedModelId,
                                )?.name ?? 'Default',
                            temperature: template.temperature,
                        }}
                    />
                )}
            </div>
        </main>
    )
}

// --- Shared primitives ---

interface SectionProps {
    template: TemplateState
    setTemplate: React.Dispatch<React.SetStateAction<TemplateState>>
    onBack?: () => void
    onNext?: () => void
    onSave?: () => void
    // Shared with the header's "Test template with real jobs" control so
    // sections (currently AI Writer) can open the same Preview sidebar.
    isPreviewOpen?: boolean
    onTogglePreview?: () => void
}

function FooterNav({
    onBack,
    onNext,
    onSave,
}: {
    onBack?: () => void
    onNext?: () => void
    onSave?: () => void
}) {
    // The last section in the wizard has no "next" step, so instead of
    // rendering a disabled Next we surface a primary Save button that
    // commits the template and returns to the gallery.
    const showSave = !!onSave && !onNext
    return (
        <div className="flex items-center justify-end gap-2 mt-8">
            <button
                type="button"
                onClick={onBack}
                disabled={!onBack}
                className="px-5 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Back
            </button>
            {showSave ? (
                <button
                    type="button"
                    onClick={onSave}
                    className="px-5 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                >
                    Save
                </button>
            ) : (
                <button
                    type="button"
                    onClick={onNext}
                    disabled={!onNext}
                    className="px-5 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            )}
        </div>
    )
}

// --- Proposal Sender Section ---

// Opens Settings in a new tab so the user's in-progress template isn't lost.
const SETTINGS_UPWORK_URL = '/settings?tab=upwork-profiles'
const openUpworkSettings = () => {
    window.open(SETTINGS_UPWORK_URL, '_blank', 'noopener,noreferrer')
}

function ProposalSenderSection({ template, setTemplate, onBack, onNext }: SectionProps) {
    const selectedProfileId = template.selectedProfileId
    const setSelectedProfileId = (id: string | null) =>
        setTemplate((t) => ({ ...t, selectedProfileId: id }))
    const selectedFilterId = template.selectedFilterId
    const setSelectedFilterId = (id: string | null) =>
        setTemplate((t) => ({ ...t, selectedFilterId: id }))

    return (
        <div className="max-w-4xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
                Proposal Sender
            </h2>
            <p className="text-sm text-gray-600 mb-6">
                Choose the Upwork profile details to use when applying.
            </p>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-gray-900">
                        Upwork profile <span className="text-red-500">*</span>
                    </label>
                </div>

                <UpworkProfileDropdown
                    selectedProfileId={selectedProfileId}
                    onSelect={setSelectedProfileId}
                />
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5 mt-4">
                <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-semibold text-gray-900">
                        Job filter
                    </label>
                    <a
                        href="/filters"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                    >
                        <GearIcon />
                        Manage Job Filters
                    </a>
                </div>

                <JobFilterDropdown
                    selectedFilterId={selectedFilterId}
                    onSelect={setSelectedFilterId}
                />
            </div>

            <FooterNav onBack={onBack} onNext={onNext} />
        </div>
    )
}

// --- Job Filter Dropdown ---

function JobFilterDropdown({
    selectedFilterId,
    onSelect,
}: {
    selectedFilterId: string | null
    onSelect: (id: string | null) => void
}) {
    const navigate = useNavigate()
    const { filters } = useFilterStore()
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    const selectedFilter = filters.find((f) => f.id === selectedFilterId) ?? null

    useEffect(() => {
        if (!isOpen) return
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen])

    const goToFilters = () => {
        setIsOpen(false)
        navigate('/filters')
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
                {selectedFilter ? (
                    <FilterSummary filter={selectedFilter} />
                ) : (
                    <span className="text-gray-500">
                        Choose a job filter for this template
                    </span>
                )}
                <span className="text-gray-500 shrink-0 ml-2">
                    <ChevronDownIcon />
                </span>
            </button>

            {isOpen && (
                <div className="absolute z-10 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    {filters.length > 0 ? (
                        <ul className="max-h-72 overflow-y-auto py-1">
                            {selectedFilter && (
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onSelect(null)
                                            setIsOpen(false)
                                        }}
                                        className="w-full flex items-center gap-2 px-3.5 py-2 text-sm text-left text-gray-500 hover:bg-gray-50 transition-colors italic"
                                    >
                                        Clear selection
                                    </button>
                                </li>
                            )}
                            {filters.map((filter) => {
                                const isSelected = filter.id === selectedFilterId
                                return (
                                    <li key={filter.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onSelect(filter.id)
                                                setIsOpen(false)
                                            }}
                                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm text-left transition-colors ${
                                                isSelected
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : 'text-gray-800 hover:bg-gray-50'
                                            }`}
                                        >
                                            <FilterSummary filter={filter} />
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <div className="px-4 py-4 text-sm text-gray-600 text-center leading-relaxed">
                            <div className="font-medium text-gray-700">
                                No job filters yet
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                Create your first filter in the Job Filter panel to use it here.
                            </p>
                        </div>
                    )}
                    <div className="border-t border-gray-100" />
                    <button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault()
                            goToFilters()
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2.5 text-sm text-left text-blue-600 hover:bg-blue-50 transition-colors font-medium"
                    >
                        <PlusIcon />
                        {filters.length > 0 ? 'Add new job filter' : 'Create a job filter'}
                    </button>
                </div>
            )}
        </div>
    )
}

// Small presentational component for the filter row — name + quick status/keyword badge.
function FilterSummary({ filter }: { filter: SavedFilter }) {
    const keywordSummary =
        filter.searchKeywords.length > 0
            ? `${filter.searchKeywords.length} keyword${filter.searchKeywords.length === 1 ? '' : 's'}`
            : 'No keywords yet'
    const statusColor =
        filter.status === 'Active'
            ? { bg: '#DCFCE7', color: '#15803D' }
            : filter.status === 'Paused'
              ? { bg: '#FEF3C7', color: '#92400E' }
              : { bg: '#E5E7EB', color: '#374151' }
    return (
        <div className="flex items-center gap-3 min-w-0">
            <span
                className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0"
                style={{ backgroundColor: statusColor.bg, color: statusColor.color }}
                aria-hidden="true"
            >
                <FilterIcon />
            </span>
            <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-900 truncate">
                    {filter.name}
                </span>
                <span className="text-xs text-gray-500 truncate">
                    {filter.status} · {keywordSummary}
                </span>
            </div>
        </div>
    )
}

// Funnel / filter icon for the filter summary tile.
function FilterIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
    )
}

// --- Job Terms Section ---

function JobTermsSection({ template, setTemplate, onBack, onNext }: SectionProps) {
    return (
        <div className="max-w-6xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Terms</h2>
            <p className="text-sm text-gray-600 mb-6">
                Set the rate and budget terms this template will use when applying.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                <HourlyRateCard template={template} setTemplate={setTemplate} />
                <FixedPriceCard template={template} setTemplate={setTemplate} />
            </div>

            <FooterNav onBack={onBack} onNext={onNext} />
        </div>
    )
}

// --- Hourly Rate Card ---

function HourlyRateCard({
    template,
    setTemplate,
}: {
    template: TemplateState
    setTemplate: React.Dispatch<React.SetStateAction<TemplateState>>
}) {
    const hourlyInvalid = !template.hourlyRate || Number(template.hourlyRate) <= 0

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
                <span
                    className="flex items-center justify-center w-11 h-11 rounded-xl"
                    style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
                >
                    <ClockDollarIcon />
                </span>
                <h3 className="text-base font-semibold text-gray-900">Hourly Rate</h3>
            </div>

            <div className="flex items-start gap-6">
                <div className="flex-1 min-w-0">
                    <label className="block text-sm font-semibold text-gray-900">
                        Hourly Rate <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                        Total amount the client will see on your proposal
                    </p>
                </div>
                <div className="shrink-0 w-52">
                    <div className="flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                            <input
                                type="text"
                                inputMode="decimal"
                                placeholder="$0.00"
                                value={template.hourlyRate}
                                onChange={(e) =>
                                    setTemplate((t) => ({ ...t, hourlyRate: e.target.value }))
                                }
                                className={`w-full px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                                    hourlyInvalid
                                        ? 'border-red-400'
                                        : 'border-gray-300 hover:border-gray-400'
                                }`}
                            />
                        </div>
                        <span className="text-sm text-gray-500 shrink-0">/hr</span>
                    </div>
                    {hourlyInvalid && (
                        <p className="text-xs text-red-500 mt-1.5">Hourly rate is required</p>
                    )}
                </div>
            </div>

            <div className="border-t border-gray-100 my-6" />

            <div>
                <h4 className="text-sm font-semibold text-gray-900">Schedule a rate increase</h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Propose an optional rate increase. If approved by your client, your rate will
                    increase automatically over the contract's lifetime. This term can't be
                    changed once you accept an offer from your client.
                </p>

                <div className="flex items-center justify-between gap-6 mt-5">
                    <label className="text-sm font-medium text-gray-900 shrink-0">
                        How often do you want a rate increase?{' '}
                        <span className="text-red-500">*</span>
                    </label>
                    <div className="shrink-0 w-52">
                        <SimpleSelect
                            value={template.rateIncreaseFrequency}
                            onChange={(value) =>
                                setTemplate((t) => ({ ...t, rateIncreaseFrequency: value }))
                            }
                            options={['Never', 'Every 3 months', 'Every 6 months', 'Every year']}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}

// --- Fixed Price Card ---

function FixedPriceCard({
    template,
    setTemplate,
}: {
    template: TemplateState
    setTemplate: React.Dispatch<React.SetStateAction<TemplateState>>
}) {
    const { priceMode } = template
    const isFixed = priceMode === 'fixed'
    const projectPriceInvalid =
        isFixed && (!template.projectPrice || Number(template.projectPrice) <= 0)

    const setPriceMode = (mode: PriceMode) =>
        setTemplate((t) => ({ ...t, priceMode: mode }))

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-6">
                <span
                    className="flex items-center justify-center w-11 h-11 rounded-xl"
                    style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}
                >
                    <FixedPriceIcon />
                </span>
                <h3 className="text-base font-semibold text-gray-900">Fixed Price</h3>
            </div>

            {/* Radio toggle — order matches the Upwork-native pattern (By Job Terms first) */}
            <div className="flex items-center gap-6 mb-4">
                <RadioOption
                    checked={priceMode === 'by-job-terms'}
                    onChange={() => setPriceMode('by-job-terms')}
                    label="By Job Terms"
                />
                <RadioOption
                    checked={isFixed}
                    onChange={() => setPriceMode('fixed')}
                    label="Fixed Project Price"
                />
            </div>

            {/* Info box — copy changes with selected radio */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-600 mb-5">
                {isFixed
                    ? 'No matter what budget the client specifies for the job, this value will be used.'
                    : 'We will set the payment terms specified by the client on Upwork.'}
            </div>

            {isFixed ? (
                <div>
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                        Project Price <span className="text-red-500">*</span>
                    </label>
                    <input
                        type="text"
                        inputMode="decimal"
                        placeholder="$0.00"
                        value={template.projectPrice}
                        onChange={(e) =>
                            setTemplate((t) => ({ ...t, projectPrice: e.target.value }))
                        }
                        className={`w-full max-w-[14rem] px-3 py-2 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            projectPriceInvalid
                                ? 'border-red-400'
                                : 'border-gray-300 hover:border-gray-400'
                        }`}
                    />
                    {projectPriceInvalid && (
                        <p className="text-xs text-red-500 mt-1.5">Project price is required</p>
                    )}

                    <label className="flex items-center gap-2 mt-5 text-sm text-gray-700 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={template.useHigherOfBoth}
                            onChange={(e) =>
                                setTemplate((t) => ({
                                    ...t,
                                    useHigherOfBoth: e.target.checked,
                                }))
                            }
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        Use project job term price if it's higher than your value
                    </label>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                            Minimum Budget{' '}
                            <span className="text-gray-400 font-normal">(Optional)</span>
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                            Skip any jobs whose budget is below this floor.
                        </p>
                        <input
                            type="text"
                            inputMode="decimal"
                            placeholder="$0.00"
                            value={template.minBudget}
                            onChange={(e) =>
                                setTemplate((t) => ({ ...t, minBudget: e.target.value }))
                            }
                            className="w-full max-w-[14rem] px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                            Bid Percentage{' '}
                            <span className="text-gray-400 font-normal">(Optional)</span>
                        </label>
                        <p className="text-xs text-gray-500 mb-2">
                            Bid a percentage of the client's budget. For example,{' '}
                            <span className="font-medium text-gray-700">115%</span> of{' '}
                            <span className="font-medium text-gray-700">$500</span> ={' '}
                            <span className="font-medium text-gray-700">$575</span>.
                        </p>
                        <div className="flex items-center gap-2 max-w-[14rem]">
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="100"
                                value={template.bidPercentage}
                                onChange={(e) =>
                                    setTemplate((t) => ({
                                        ...t,
                                        bidPercentage: e.target.value,
                                    }))
                                }
                                className="flex-1 px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400"
                            />
                            <span className="text-sm text-gray-500">%</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

// --- Reusable Radio ---

function RadioOption({
    checked,
    onChange,
    label,
}: {
    checked: boolean
    onChange: () => void
    label: string
}) {
    return (
        <label className="flex items-center gap-2 cursor-pointer select-none">
            <span className="relative inline-flex w-4 h-4">
                <input
                    type="radio"
                    checked={checked}
                    onChange={onChange}
                    className="appearance-none w-4 h-4 rounded-full border border-gray-300 checked:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer transition-colors"
                />
                {checked && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                    </span>
                )}
            </span>
            <span className="text-sm text-gray-800">{label}</span>
        </label>
    )
}

// --- Simple Select ---

function SimpleSelect({
    value,
    onChange,
    options,
}: {
    value: string
    onChange: (value: string) => void
    options: string[]
}) {
    const [isOpen, setIsOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!isOpen) return
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClick)
        return () => document.removeEventListener('mousedown', handleClick)
    }, [isOpen])

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
                <span className="text-gray-800">{value}</span>
                <span className="text-gray-500 shrink-0 ml-2">
                    <ChevronDownIcon />
                </span>
            </button>
            {isOpen && (
                <ul className="absolute z-10 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden py-1 max-h-60 overflow-y-auto">
                    {options.map((option) => {
                        const isSelected = option === value
                        return (
                            <li key={option}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(option)
                                        setIsOpen(false)
                                    }}
                                    className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                                        isSelected
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-gray-800 hover:bg-gray-50'
                                    }`}
                                >
                                    {option}
                                </button>
                            </li>
                        )
                    })}
                </ul>
            )}
        </div>
    )
}

// --- Upwork Profile Dropdown ---
// Mirrors the pattern of the Proposal Generator modal dropdown: shows
// either the connected profiles or a "+ Connect to Upwork profile" CTA
// that jumps the user into Settings > Upwork Profile to wire one up.

function UpworkProfileDropdown({
    selectedProfileId,
    onSelect,
}: {
    selectedProfileId: string | null
    onSelect: (id: string) => void
}) {
    const { connection } = useUpworkStore()
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Build the list of available profiles from the shared store.
    const profiles: UpworkProfile[] = connection.profile ? [connection.profile] : []
    const selectedProfile = profiles.find((p) => p.id === selectedProfileId) ?? null

    // Close on outside click.
    useEffect(() => {
        if (!isOpen) return
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen])

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
                {selectedProfile ? (
                    <ProfileSummary profile={selectedProfile} />
                ) : (
                    <span className="text-gray-500">
                        Choose an Upwork profile to send the proposal
                    </span>
                )}
                <span className="text-gray-500 shrink-0 ml-2">
                    <ChevronDownIcon />
                </span>
            </button>

            {isOpen && (
                <div className="absolute z-10 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    {profiles.length > 0 ? (
                        <ul className="max-h-72 overflow-y-auto py-1">
                            {profiles.map((profile) => {
                                const isSelected = profile.id === selectedProfileId
                                return (
                                    <li key={profile.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onSelect(profile.id)
                                                setIsOpen(false)
                                            }}
                                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm text-left transition-colors ${
                                                isSelected
                                                    ? 'bg-blue-50 text-blue-700'
                                                    : 'text-gray-800 hover:bg-gray-50'
                                            }`}
                                        >
                                            <ProfileSummary profile={profile} />
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <div className="px-3.5 py-3 text-sm text-gray-500 text-center">
                            No Upwork profiles connected yet
                        </div>
                    )}
                    <div className="border-t border-gray-100" />
                    <button
                        type="button"
                        onClick={(e) => {
                            e.preventDefault()
                            setIsOpen(false)
                            openUpworkSettings()
                        }}
                        className="w-full flex items-center gap-2 px-3.5 py-2.5 text-sm text-left text-blue-600 hover:bg-blue-50 transition-colors font-medium"
                    >
                        <PlusIcon />
                        Connect to Upwork profile
                    </button>
                </div>
            )}
        </div>
    )
}

// Small presentational component for the avatar + name + Upwork ID row.
function ProfileSummary({ profile }: { profile: UpworkProfile }) {
    const initials = profile.name
        .split(' ')
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase()
    return (
        <div className="flex items-center gap-3 min-w-0">
            <span
                className="flex items-center justify-center w-8 h-8 rounded-full text-white text-xs font-semibold shrink-0"
                style={{ backgroundColor: profile.avatarColor }}
                aria-hidden="true"
            >
                {initials}
            </span>
            <div className="flex flex-col min-w-0">
                <span className="text-sm font-medium text-gray-900 truncate">
                    {profile.name}
                </span>
                <span className="text-xs text-gray-500 truncate">
                    ID: {profile.upworkId}
                </span>
            </div>
        </div>
    )
}

// Small + icon used inside the dropdown CTA.
function PlusIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    )
}

// --- AI Writer Section ---

// Larger pencil used in the AI Instructions icon tile.
const PencilLargeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
)

const MessageSquaresIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2Z" />
        <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
    </svg>
)

const FilePlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="12" y1="12" x2="12" y2="18" />
        <line x1="9" y1="15" x2="15" y2="15" />
    </svg>
)

const FileLinesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
    </svg>
)

const InfoCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="11" x2="12" y2="17" />
        <circle cx="12" cy="7.5" r="0.6" fill="currentColor" />
    </svg>
)

const LightbulbIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7c.8.7 1 1.3 1 2.3h6c0-1 .2-1.6 1-2.3A7 7 0 0 0 12 2Z" />
    </svg>
)

const ExternalLinkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
)

// Toolbar glyphs for the Template Structure rich-text editor mock.
const BoldIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 4h8a4 4 0 0 1 0 8H6Z" />
        <path d="M6 12h9a4 4 0 0 1 0 8H6Z" />
    </svg>
)

const ItalicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="4" x2="10" y2="4" />
        <line x1="14" y1="20" x2="5" y2="20" />
        <line x1="15" y1="4" x2="9" y2="20" />
    </svg>
)

const UnderlineIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3v7a6 6 0 0 0 12 0V3" />
        <line x1="4" y1="21" x2="20" y2="21" />
    </svg>
)

const SmileIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
    </svg>
)

const ListIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
)

// --- AI Instructions generation (backend seam) ---
//
// The "Generate instructions" button sends whatever the user has typed in the
// prompt textarea to an AI model and replaces the textarea with the model's
// generated instructions. This function is the single swap-in point for the
// real backend — production code only needs to replace the mocked response
// with a fetch() call, e.g.:
//
//     const res = await fetch('/api/proposals/generate-instructions', {
//         method: 'POST',
//         signal,
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(req),
//     })
//     if (!res.ok) throw new Error(`Failed: ${res.status}`)
//     return (await res.json()) as GenerateInstructionsResponse
export interface GenerateInstructionsRequest {
    // Whatever the user has typed so far. The model uses this as context to
    // write a more tailored system prompt.
    currentPrompt: string
}
export interface GenerateInstructionsResponse {
    instructions: string
}
export async function generateAIInstructions(
    req: GenerateInstructionsRequest,
    signal?: AbortSignal,
): Promise<GenerateInstructionsResponse> {
    // Prototype mock — simulates a round-trip to the AI provider. The real
    // backend call drops in at the top of this function (see comment above).
    await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(resolve, 800)
        signal?.addEventListener('abort', () => {
            clearTimeout(timer)
            reject(new DOMException('Aborted', 'AbortError'))
        })
    })
    void req
    return { instructions: 'This prompt is generated by AI' }
}

function AIWriterSection({ template, setTemplate, onBack, onNext, isPreviewOpen, onTogglePreview }: SectionProps) {
    const promptInvalid = !template.aiPrompt.trim()
    // Loading state for the "Generate instructions" button so clicks can be
    // debounced and the label can reflect progress while the AI model works.
    const [isGenerating, setIsGenerating] = useState(false)

    const handleGenerateInstructions = async () => {
        if (isGenerating) return
        setIsGenerating(true)
        try {
            const { instructions } = await generateAIInstructions({
                currentPrompt: template.aiPrompt,
            })
            setTemplate((t) => ({ ...t, aiPrompt: instructions, hasAIInstructions: true }))
        } catch (err) {
            // Swallow abort; prototype doesn't surface network errors.
            if ((err as { name?: string })?.name !== 'AbortError') {
                toast.error('Failed to generate instructions. Please try again.')
            }
        } finally {
            setIsGenerating(false)
        }
    }

    return (
        <div className="max-w-6xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">AI Writer</h2>
            <p className="text-sm text-gray-600 mb-6">
                Configure how AI writes and personalizes your proposals.
            </p>

            {/* Info banner */}
            <div
                className="flex items-center justify-between gap-4 rounded-xl border px-5 py-4 mb-5"
                style={{ backgroundColor: '#EFF4FF', borderColor: '#DBE4FF' }}
            >
                <div className="flex items-start gap-3 min-w-0">
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white shrink-0 text-blue-600">
                        <EyeIcon />
                    </span>
                    <div className="min-w-0">
                        <div className="text-sm font-semibold text-gray-900">
                            Test your prompt on live jobs
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5">
                            Open the job preview panel to generate a proposal with your current
                            prompt and iterate faster.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onTogglePreview}
                    aria-pressed={isPreviewOpen}
                    className="flex items-center gap-1.5 shrink-0 px-4 py-1.5 text-sm font-medium text-blue-600 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors"
                >
                    {isPreviewOpen ? <EyeOffIcon /> : <EyeIcon />}
                    {isPreviewOpen ? 'Hide job preview' : 'Preview jobs'}
                </button>
            </div>

            {/* AI Instructions card — always visible */}
            <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
                <div className="flex items-start gap-4">
                    <span
                        className="flex items-center justify-center w-11 h-11 rounded-xl shrink-0"
                        style={{ backgroundColor: '#EDE9FE', color: '#7C3AED' }}
                    >
                        <PencilLargeIcon />
                    </span>
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base font-semibold text-gray-900">AI Instructions</h3>
                        <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                            Instruct the AI on exactly how to write your proposals. Input your
                            "System Prompt" here to define rules for handling client requirements,
                            avoiding AI detection, formatting portfolio links, and creating natural
                            opening hooks.
                        </p>

                        <div className="flex items-center justify-between mt-5 mb-2">
                            <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                                Prompt <span className="text-red-500">*</span>
                                <span className="text-gray-400" title="Your system prompt is sent with every proposal.">
                                    <InfoCircleIcon />
                                </span>
                            </label>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={handleGenerateInstructions}
                                    disabled={isGenerating}
                                    className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:underline disabled:opacity-60 disabled:cursor-not-allowed disabled:no-underline"
                                    style={{ color: '#7C3AED' }}
                                    aria-busy={isGenerating}
                                >
                                    <SparklesIcon />
                                    {isGenerating ? 'Generating…' : 'Generate instructions'}
                                </button>
                            </div>
                        </div>

                        <textarea
                            value={template.aiPrompt}
                            onChange={(e) =>
                                setTemplate((t) => ({ ...t, aiPrompt: e.target.value }))
                            }
                            placeholder="Your are an Upwork proposal writer..."
                            rows={6}
                            className={`w-full px-3.5 py-3 text-sm bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y ${
                                promptInvalid
                                    ? 'border-red-300 hover:border-red-400'
                                    : 'border-gray-300 hover:border-gray-400'
                            }`}
                        />
                        {promptInvalid && (
                            <p className="text-xs text-red-500 mt-1.5">Prompt is required</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Client Questions — toggleable */}
            <CollapsibleCard
                icon={<MessageSquaresIcon />}
                iconBg="#DCFCE7"
                iconColor="#15803D"
                title="Client Questions"
                description="Configure how AI should answer client questions during the proposal process. This helps ensure consistent and professional responses."
                enabled={template.clientQuestionsEnabled}
                onToggle={(next) =>
                    setTemplate((t) => ({ ...t, clientQuestionsEnabled: next }))
                }
            >
                <div className="mt-5">
                    <label className="block text-sm font-semibold text-gray-900 mb-1.5">
                        Prompt
                    </label>
                    <p className="text-xs text-gray-500 mb-2">
                        Describe how the AI should handle free-form client questions.
                    </p>
                    <textarea
                        value={template.clientQuestionsPrompt}
                        onChange={(e) =>
                            setTemplate((t) => ({
                                ...t,
                                clientQuestionsPrompt: e.target.value,
                            }))
                        }
                        placeholder="Answer each question directly, reference relevant experience, and keep responses under 3 sentences..."
                        rows={4}
                        className="w-full px-3.5 py-3 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 resize-y"
                    />

                    <div className="mt-6 flex items-start justify-between gap-4">
                        <div>
                            <h4 className="text-sm font-semibold text-gray-900">
                                Targeted Answers
                            </h4>
                            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                                Pin specific responses to recurring questions. The AI will use
                                these verbatim whenever a matching question appears.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() =>
                                setTemplate((t) => ({
                                    ...t,
                                    targetedAnswers: [
                                        ...t.targetedAnswers,
                                        { id: `ans_${Date.now()}`, question: '', answer: '' },
                                    ],
                                }))
                            }
                            className="flex items-center gap-1.5 shrink-0 px-3 py-1.5 text-sm font-medium text-blue-600 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-colors"
                        >
                            <PlusIcon />
                            Create Answer
                        </button>
                    </div>

                    {template.targetedAnswers.length > 0 && (
                        <div className="flex flex-col gap-3 mt-4">
                            {template.targetedAnswers.map((answer, index) => (
                                <div
                                    key={answer.id}
                                    className="border border-gray-200 rounded-lg p-4 bg-gray-50"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-medium text-gray-500">
                                            Answer #{index + 1}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setTemplate((t) => ({
                                                    ...t,
                                                    targetedAnswers: t.targetedAnswers.filter(
                                                        (a) => a.id !== answer.id,
                                                    ),
                                                }))
                                            }
                                            className="text-xs text-gray-500 hover:text-red-600 transition-colors"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Question"
                                        value={answer.question}
                                        onChange={(e) =>
                                            setTemplate((t) => ({
                                                ...t,
                                                targetedAnswers: t.targetedAnswers.map((a) =>
                                                    a.id === answer.id
                                                        ? { ...a, question: e.target.value }
                                                        : a,
                                                ),
                                            }))
                                        }
                                        className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 mb-2"
                                    />
                                    <textarea
                                        placeholder="Answer"
                                        value={answer.answer}
                                        onChange={(e) =>
                                            setTemplate((t) => ({
                                                ...t,
                                                targetedAnswers: t.targetedAnswers.map((a) =>
                                                    a.id === answer.id
                                                        ? { ...a, answer: e.target.value }
                                                        : a,
                                                ),
                                            }))
                                        }
                                        rows={2}
                                        className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 resize-y"
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </CollapsibleCard>

            {/* Additional Context — toggleable */}
            <CollapsibleCard
                icon={<FilePlusIcon />}
                iconBg="#DBEAFE"
                iconColor="#1D4ED8"
                title="Additional Context"
                description="Tell us about yourself in your own words. Include your background, achievements, portfolio links, GitHub, LinkedIn, or any other information that will help AI create more personalized proposals."
                enabled={template.additionalContextEnabled}
                onToggle={(next) =>
                    setTemplate((t) => ({ ...t, additionalContextEnabled: next }))
                }
            >
                <div className="mt-5">
                    <textarea
                        value={template.additionalContext}
                        onChange={(e) =>
                            setTemplate((t) => ({ ...t, additionalContext: e.target.value }))
                        }
                        placeholder={
                            "I'm a full-stack engineer with 8+ years building SaaS products.\n\nPortfolio: https://example.com\nGitHub: https://github.com/username\nLinkedIn: https://linkedin.com/in/username\n\nAchievements: shipped X, scaled Y to 10M users..."
                        }
                        rows={7}
                        className="w-full px-3.5 py-3 text-sm bg-white border border-gray-300 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:border-gray-400 resize-y"
                    />
                </div>
            </CollapsibleCard>

            {/* Template Structure — toggleable */}
            <CollapsibleCard
                icon={<FileLinesIcon />}
                iconBg="#FEF3C7"
                iconColor="#B45309"
                title="Template Structure"
                titleSuffix={
                    <span className="text-sm font-normal text-gray-400 ml-1">(Optional)</span>
                }
                description="Define specific template structure, prompts, or content that AI should follow when writing cover letters. Combine your static text with dynamic AI-generated parts for a natural, personalized result. This gives you more control over the exact format and content."
                extra={
                    <a
                        href="#"
                        onClick={(e) => e.preventDefault()}
                        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-1.5"
                    >
                        See documentation
                        <ExternalLinkIcon />
                    </a>
                }
                enabled={template.templateStructureEnabled}
                onToggle={(next) =>
                    setTemplate((t) => ({ ...t, templateStructureEnabled: next }))
                }
            >
                <div className="mt-5">
                    <RichTextEditorMock
                        value={template.templateStructureContent}
                        onChange={(value) =>
                            setTemplate((t) => ({ ...t, templateStructureContent: value }))
                        }
                    />

                    <label className="flex items-start gap-2 mt-5 text-sm text-gray-700 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={template.abTestingEnabled}
                            onChange={(e) =>
                                setTemplate((t) => ({
                                    ...t,
                                    abTestingEnabled: e.target.checked,
                                }))
                            }
                            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 shrink-0"
                        />
                        <span>
                            <span className="font-medium text-gray-900">Enable A/B testing</span>
                            <span className="block text-xs text-gray-500 mt-0.5 leading-relaxed">
                                A/B testing allows you to compare two versions of a cover letter to
                                see which one performs better. Half of your proposals use version A,
                                the other half use version B, and we track the win rate.
                            </span>
                        </span>
                    </label>
                </div>
            </CollapsibleCard>

            <FooterNav onBack={onBack} onNext={onNext} />
        </div>
    )
}

// --- Collapsible Card (icon + title + toggle, expands downward) ---

function CollapsibleCard({
    icon,
    iconBg,
    iconColor,
    title,
    titleSuffix,
    description,
    extra,
    enabled,
    onToggle,
    children,
}: {
    icon: React.ReactNode
    iconBg: string
    iconColor: string
    title: string
    titleSuffix?: React.ReactNode
    description: string
    extra?: React.ReactNode
    enabled: boolean
    onToggle: (next: boolean) => void
    children: React.ReactNode
}) {
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-6 mb-5">
            <div className="flex items-start gap-4">
                <span
                    className="flex items-center justify-center w-11 h-11 rounded-xl shrink-0"
                    style={{ backgroundColor: iconBg, color: iconColor }}
                >
                    {icon}
                </span>
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900">
                        {title}
                        {titleSuffix}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                        {description}
                    </p>
                    {extra}
                </div>
                <ToggleSwitch enabled={enabled} onChange={onToggle} />
            </div>
            {enabled && <div className="pl-[60px]">{children}</div>}
        </div>
    )
}

// --- Toggle Switch ---

function ToggleSwitch({
    enabled,
    onChange,
}: {
    enabled: boolean
    onChange: (next: boolean) => void
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onChange(!enabled)}
            className="relative inline-flex items-center w-11 h-6 rounded-full transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
            style={{ backgroundColor: enabled ? '#2563EB' : '#D1D5DB' }}
        >
            <span
                className="inline-block w-5 h-5 rounded-full bg-white shadow-sm transition-transform"
                style={{ transform: enabled ? 'translateX(22px)' : 'translateX(2px)' }}
            />
        </button>
    )
}

// --- Rich Text Editor (visual mock) ---
// The toolbar buttons are stub actions — clicking them focuses the editor
// and surfaces the intended affordance without wiring a full formatting
// engine, which is overkill for a template prototype.

function RichTextEditorMock({
    value,
    onChange,
}: {
    value: string
    onChange: (value: string) => void
}) {
    return (
        <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent bg-white">
            {/* Toolbar */}
            <div className="flex items-center gap-1 flex-wrap px-2 py-1.5 border-b border-gray-200 bg-gray-50">
                <ToolbarPillButton label="Add AI prompt" />
                <ToolbarPillButton label="Add Spyntax" />
                <ToolbarDivider />
                <ToolbarIconButton aria-label="Emoji">
                    <SmileIcon />
                </ToolbarIconButton>
                <ToolbarDivider />
                <ToolbarIconButton aria-label="Bold">
                    <BoldIcon />
                </ToolbarIconButton>
                <ToolbarIconButton aria-label="Italic">
                    <ItalicIcon />
                </ToolbarIconButton>
                <ToolbarIconButton aria-label="Underline">
                    <UnderlineIcon />
                </ToolbarIconButton>
                <ToolbarDivider />
                <ToolbarIconButton aria-label="List">
                    <ListIcon />
                </ToolbarIconButton>
            </div>
            {/* Editor surface — a textarea for simplicity; the toolbar is
                a visual affordance demonstrating the intended editor. */}
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder="Write your template. Use 'Add AI prompt' for dynamic sections and 'Add Spyntax' for {variations|like|this}."
                rows={8}
                className="w-full px-3.5 py-3 text-sm text-gray-800 bg-white border-0 focus:outline-none resize-y"
            />
        </div>
    )
}

function ToolbarPillButton({ label }: { label: string }) {
    return (
        <button
            type="button"
            className="px-2.5 py-1 text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-md hover:bg-gray-100 hover:border-gray-300 transition-colors"
        >
            {label}
        </button>
    )
}

function ToolbarIconButton({
    children,
    ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button
            type="button"
            {...rest}
            className="p-1.5 text-gray-600 rounded-md hover:bg-gray-200 hover:text-gray-900 transition-colors"
        >
            {children}
        </button>
    )
}

function ToolbarDivider() {
    return <span className="w-px h-5 bg-gray-200 mx-1" aria-hidden="true" />
}

// --- AI Settings Section ---

// Pink robot used as the card header icon.
const RobotIcon = ({ size = 22 }: { size?: number }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="8" width="18" height="12" rx="2" />
        <path d="M12 8V4" />
        <circle cx="12" cy="3" r="1" />
        <circle cx="8.5" cy="13.5" r="1.2" />
        <circle cx="15.5" cy="13.5" r="1.2" />
        <path d="M9 17h6" />
        <path d="M3 13h-1" />
        <path d="M21 13h1" />
    </svg>
)

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
    </svg>
)

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
)

// --- Brand marks (small, decorative) ---

type BrandId = 'default' | 'openai' | 'anthropic' | 'google' | 'xai'

// Simple OpenAI-inspired knot mark.
const OpenAIGlyph = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 4.5a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4 4 4 0 0 1-4-4v-7a4 4 0 0 1 4-4Z" />
        <path d="M4.5 12a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4 4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4Z" />
    </svg>
)

// Anthropic's logo evokes an asterisk/starburst — approximated with a 6-point star.
const AnthropicGlyph = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2 13.6 8.8 20.5 6.5l-4.2 5.8 5.7 4-6.9-1 1 6.9-4-5.7-5.8 4.2 2.3-6.9L1.5 12l6.8-2.3L6 3.8l5.8 4.2Z" />
    </svg>
)

// Google/Gemini uses a 4-point sparkle.
const GeminiGlyph = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2 13.5 9 21 12 13.5 15 12 22 10.5 15 3 12 10.5 9Z" />
    </svg>
)

// xAI simply uses an X.
const XAIGlyph = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="5" x2="19" y2="19" />
        <line x1="19" y1="5" x2="5" y2="19" />
    </svg>
)

function BrandMark({ brand }: { brand: BrandId }) {
    const base = 'flex items-center justify-center w-7 h-7 rounded-lg shrink-0'
    switch (brand) {
        case 'default':
            return (
                <span className={base} style={{ backgroundColor: '#F3F4F6', color: '#4B5563' }}>
                    <RobotIcon size={16} />
                </span>
            )
        case 'openai':
            return (
                <span className={base} style={{ backgroundColor: '#111827', color: '#FFFFFF' }}>
                    <OpenAIGlyph />
                </span>
            )
        case 'anthropic':
            return (
                <span className={base} style={{ backgroundColor: '#FEEBD3', color: '#D97706' }}>
                    <AnthropicGlyph />
                </span>
            )
        case 'google':
            return (
                <span className={base} style={{ backgroundColor: '#E0EAFD', color: '#1D4ED8' }}>
                    <GeminiGlyph />
                </span>
            )
        case 'xai':
            return (
                <span className={base} style={{ backgroundColor: '#000000', color: '#FFFFFF' }}>
                    <XAIGlyph />
                </span>
            )
    }
}

// --- Model catalog ---

type ModelTag = { label: string; variant: 'credits' | 'deprecated' }

interface ModelOption {
    id: string
    brand: BrandId
    name: string
    provider: string
    description: string
    tag?: ModelTag
}

const MODEL_OPTIONS: ModelOption[] = [
    {
        id: 'default',
        brand: 'default',
        name: 'Default',
        provider: '',
        description: 'Currently: Gemini 3 Flash Preview (Google)',
    },
    {
        id: 'gpt-4o',
        brand: 'openai',
        name: 'GPT-4o',
        provider: 'OpenAI',
        description: 'Most capable, balanced performance',
    },
    {
        id: 'gpt-4o-mini',
        brand: 'openai',
        name: 'GPT-4o Mini',
        provider: 'OpenAI',
        description: 'Fast and cheap, best for simple tasks',
    },
    {
        id: 'gpt-5',
        brand: 'openai',
        name: 'GPT-5',
        provider: 'OpenAI',
        description: 'Top-tier reasoning for complex proposals',
        tag: { label: '2x credits', variant: 'credits' },
    },
    {
        id: 'claude-sonnet-4-6',
        brand: 'anthropic',
        name: 'Claude Sonnet 4.6',
        provider: 'Anthropic',
        description: 'Excellent for nuanced, human-sounding writing',
    },
    {
        id: 'claude-opus-4',
        brand: 'anthropic',
        name: 'Claude Opus 4',
        provider: 'Anthropic',
        description: 'Highest quality writing and deep reasoning',
        tag: { label: '2x credits', variant: 'credits' },
    },
    {
        id: 'claude-3-haiku',
        brand: 'anthropic',
        name: 'Claude 3 Haiku',
        provider: 'Anthropic',
        description: 'Legacy fast model',
        tag: { label: 'Deprecated', variant: 'deprecated' },
    },
    {
        id: 'gemini-3-flash',
        brand: 'google',
        name: 'Gemini 3 Flash Preview',
        provider: 'Google',
        description: 'Fast and cheap, powers the Default option',
    },
    {
        id: 'gemini-2-5-pro',
        brand: 'google',
        name: 'Gemini 2.5 Pro',
        provider: 'Google',
        description: '1M-token context, great for long jobs',
    },
    {
        id: 'grok-2',
        brand: 'xai',
        name: 'Grok 2',
        provider: 'xAI',
        description: 'Conversational tone, great for long-form',
    },
    {
        id: 'gpt-3-5-turbo',
        brand: 'openai',
        name: 'GPT-3.5 Turbo',
        provider: 'OpenAI',
        description: 'Legacy budget model',
        tag: { label: 'Deprecated', variant: 'deprecated' },
    },
]

function getModelById(id: string): ModelOption {
    return MODEL_OPTIONS.find((m) => m.id === id) ?? MODEL_OPTIONS[0]
}

function AISettingsSection({ template, setTemplate, onBack, onNext, onSave }: SectionProps) {
    const selectedModel = getModelById(template.selectedModelId)

    return (
        <div className="max-w-5xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">AI Settings</h2>
            <p className="text-sm text-gray-600 mb-6">
                Fine-tune AI model selection and parameters for optimal proposal generation.
            </p>

            <div className="bg-white border border-gray-200 rounded-xl p-6">
                {/* Model picker */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-semibold text-gray-900">Model</label>
                    </div>
                    <ModelDropdown
                        selected={selectedModel}
                        onSelect={(id) =>
                            setTemplate((t) => ({ ...t, selectedModelId: id }))
                        }
                    />
                </div>

                {/* Temperature slider */}
                <div>
                    <label className="block text-sm font-semibold text-gray-900">
                        Temperature: {formatTemperature(template.temperature)}
                    </label>
                    <TemperatureSlider
                        value={template.temperature}
                        onChange={(v) => setTemplate((t) => ({ ...t, temperature: v }))}
                    />
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                        Lower values produce more focused, consistent responses. Higher values
                        create more creative, varied content.
                    </p>
                </div>
            </div>

            <FooterNav onBack={onBack} onNext={onNext} onSave={onSave} />
        </div>
    )
}

function formatTemperature(value: number): string {
    // Show integers without trailing .0, decimals with one place.
    return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

// --- Model dropdown (searchable, fixed max height) ---

function ModelDropdown({
    selected,
    onSelect,
}: {
    selected: ModelOption
    onSelect: (id: string) => void
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const containerRef = useRef<HTMLDivElement>(null)

    // Close on outside click.
    useEffect(() => {
        if (!isOpen) return
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false)
                setQuery('')
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [isOpen])

    const normalizedQuery = query.trim().toLowerCase()
    const filteredModels = normalizedQuery
        ? MODEL_OPTIONS.filter((m) => {
              const haystack =
                  `${m.name} ${m.provider} ${m.description}`.toLowerCase()
              return haystack.includes(normalizedQuery)
          })
        : MODEL_OPTIONS

    return (
        <div className="relative" ref={containerRef}>
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
                <span className="flex items-center gap-2.5 min-w-0">
                    <BrandMark brand={selected.brand} />
                    <span className="flex items-center gap-2 min-w-0 flex-wrap">
                        <span className="font-semibold text-gray-900">{selected.name}</span>
                        {selected.description && (
                            <span className="text-gray-500 text-xs">
                                • {selected.description}
                            </span>
                        )}
                    </span>
                </span>
                <span className="text-gray-500 shrink-0">
                    <ChevronDownIcon />
                </span>
            </button>

            {/* Menu */}
            {isOpen && (
                <div className="absolute z-20 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    {/* Search */}
                    <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100">
                        <span className="text-gray-400 shrink-0">
                            <SearchIcon />
                        </span>
                        <input
                            type="text"
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search models (gpt, claude, gemini...)"
                            className="flex-1 text-sm text-gray-800 bg-transparent border-0 focus:outline-none placeholder-gray-400"
                        />
                    </div>
                    {/* List — fixed max height so the slider stays on-screen */}
                    <ul className="max-h-80 overflow-y-auto py-1">
                        {filteredModels.length > 0 ? (
                            filteredModels.map((model) => {
                                const isSelected = model.id === selected.id
                                return (
                                    <li key={model.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onSelect(model.id)
                                                setIsOpen(false)
                                                setQuery('')
                                            }}
                                            className={`w-full flex items-start gap-3 px-3 py-2.5 text-left transition-colors ${
                                                isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                                            }`}
                                        >
                                            <BrandMark brand={model.brand} />
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-semibold text-gray-900">
                                                        {model.name}
                                                    </span>
                                                    {model.provider && (
                                                        <span className="text-xs text-gray-500">
                                                            • {model.provider}
                                                        </span>
                                                    )}
                                                    {model.tag && <ModelTagPill tag={model.tag} />}
                                                </div>
                                                <p className="text-xs text-gray-500 mt-0.5 truncate">
                                                    {model.description}
                                                </p>
                                            </div>
                                            {isSelected && (
                                                <span
                                                    className="mt-0.5 text-blue-600 shrink-0"
                                                    aria-label="Selected"
                                                >
                                                    <CheckIcon />
                                                </span>
                                            )}
                                        </button>
                                    </li>
                                )
                            })
                        ) : (
                            <li className="px-3 py-6 text-sm text-gray-500 text-center">
                                No models match "{query}"
                            </li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    )
}

function ModelTagPill({ tag }: { tag: ModelTag }) {
    const styles =
        tag.variant === 'credits'
            ? { backgroundColor: '#DBEAFE', color: '#1D4ED8', borderColor: '#BFDBFE' }
            : { backgroundColor: '#FEF3C7', color: '#92400E', borderColor: '#FDE68A' }
    return (
        <span
            className="inline-flex items-center px-2 py-0.5 text-[10px] font-semibold rounded-full border"
            style={styles}
        >
            {tag.label}
        </span>
    )
}

// --- Temperature slider ---
// Built from primitives rather than `<input type="range">` so the blue
// track + white handle styling is consistent across browsers without
// needing a global CSS rule.

function TemperatureSlider({
    value,
    onChange,
}: {
    value: number
    onChange: (value: number) => void
}) {
    const trackRef = useRef<HTMLDivElement>(null)
    const isDraggingRef = useRef(false)
    const min = 0
    const max = 2
    const step = 0.1
    const percent = ((value - min) / (max - min)) * 100

    const updateFromClientX = (clientX: number) => {
        const track = trackRef.current
        if (!track) return
        const rect = track.getBoundingClientRect()
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
        const raw = min + ratio * (max - min)
        const snapped = Math.round(raw / step) * step
        onChange(Math.round(snapped * 10) / 10)
    }

    useEffect(() => {
        const handleMove = (e: MouseEvent) => {
            if (isDraggingRef.current) updateFromClientX(e.clientX)
        }
        const handleUp = () => {
            isDraggingRef.current = false
        }
        window.addEventListener('mousemove', handleMove)
        window.addEventListener('mouseup', handleUp)
        return () => {
            window.removeEventListener('mousemove', handleMove)
            window.removeEventListener('mouseup', handleUp)
        }
    }, [])

    const onKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault()
            onChange(Math.max(min, Math.round((value - step) * 10) / 10))
        } else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault()
            onChange(Math.min(max, Math.round((value + step) * 10) / 10))
        }
    }

    return (
        <div className="mt-3 mb-1 select-none">
            <div
                ref={trackRef}
                onMouseDown={(e) => {
                    isDraggingRef.current = true
                    updateFromClientX(e.clientX)
                }}
                className="relative w-full h-1.5 rounded-full cursor-pointer"
                style={{ backgroundColor: '#E5E7EB' }}
            >
                <div
                    className="absolute top-0 left-0 h-full rounded-full"
                    style={{ width: `${percent}%`, backgroundColor: '#2563EB' }}
                />
                <div
                    role="slider"
                    tabIndex={0}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuenow={value}
                    aria-label="Temperature"
                    onKeyDown={onKeyDown}
                    onMouseDown={(e) => {
                        e.stopPropagation()
                        isDraggingRef.current = true
                    }}
                    className="absolute top-1/2 w-5 h-5 rounded-full bg-white border border-gray-300 shadow-md cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{
                        left: `${percent}%`,
                        transform: 'translate(-50%, -50%)',
                    }}
                />
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
                <span>Focused</span>
                <span>Balanced</span>
                <span>Creative</span>
            </div>
        </div>
    )
}

// --- Placeholder Section ---

function PlaceholderSection({
    title,
    description,
    onBack,
    onNext,
}: {
    title: string
    description: string
    onBack?: () => void
    onNext?: () => void
}) {
    return (
        <div className="max-w-4xl">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">{title}</h2>
            <p className="text-sm text-gray-600 mb-6">{description}</p>
            <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-sm text-gray-500">
                Coming soon.
            </div>
            <FooterNav onBack={onBack} onNext={onNext} />
        </div>
    )
}

export default NewProposalTemplatePage
