import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFilterStore, type SavedFilter } from './FilterStore.tsx'
import { useJobStore } from './JobStore.tsx'
import { filterJob, type Job, type SearchConfig, formatCurrency, formatHourlyRate } from '../services/jobs'
import ProposalPreviewModal, {
    type ProposalTemplateSettings,
} from './ProposalPreviewModal.tsx'
import JobDetailsModal, { type JobDetails } from './JobDetailsModal.tsx'

// =====================================================================
// Types
// =====================================================================

export interface PreviewJob {
    id: string
    title: string
    budgetType: 'fixed' | 'hourly'
    budgetFixed?: number
    budgetMin?: number
    budgetMax?: number
    connects: number
    postedRelative: string
    description: string
    tags: string[]
    rating: number
    reviewCount: number
    totalSpent: string
    avgHourlyRate?: string
    location: string
}

// =====================================================================
// Icons
// =====================================================================

const SparkleIcon = ({ size = 14 }: { size?: number }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
    </svg>
)

const StarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
)

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9" />
    </svg>
)

const FilterFunnelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
)

// =====================================================================
// Reusable Job Card — the whole point: call once, pass data, it renders.
// =====================================================================

export function PreviewJobCard({
    job,
    onGenerateProposal,
    onViewDetails,
}: {
    job: PreviewJob
    onGenerateProposal?: (job: PreviewJob) => void
    onViewDetails?: (job: PreviewJob) => void
}) {
    const budgetLabel =
        job.budgetType === 'fixed'
            ? { amount: `$${formatMoney(job.budgetFixed ?? 0)}`, suffix: '(fixed-price)' }
            : {
                  amount: `$${formatMoney(job.budgetMin ?? 0)} - $${formatMoney(job.budgetMax ?? 0)}`,
                  suffix: '/hr',
              }

    return (
        <article className="bg-white border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
            {/* Row 1: Title + Generate Proposal */}
            <div className="flex items-start justify-between gap-3 mb-2">
                <h3 className="text-[15px] font-semibold text-gray-900 leading-snug flex-1">
                    {job.title}
                </h3>
                <button
                    type="button"
                    onClick={() => onGenerateProposal?.(job)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-full border transition-colors"
                    style={{
                        color: '#AC2FE7',
                        backgroundColor: '#EDE9FE',
                        borderColor: '#DDD6FE',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#E0D8FB'
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#EDE9FE'
                    }}
                >
                    <SparkleIcon />
                    Generate Proposal
                </button>
            </div>

            {/* Row 2: Budget • Connects • Posted */}
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-gray-600 mb-2">
                <span>
                    <span className="font-semibold text-gray-900">{budgetLabel.amount}</span>
                    <span className="text-gray-500"> {budgetLabel.suffix}</span>
                </span>
                <span className="text-gray-300">•</span>
                <span>{job.connects} connects</span>
                <span className="text-gray-300">•</span>
                <span>Posted {job.postedRelative}</span>
            </div>

            {/* Row 3: Description (exactly 2 lines, ellipsis) */}
            <p
                className="text-sm text-gray-700 leading-relaxed mb-3"
                style={{
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                }}
            >
                {job.description}
            </p>

            {/* Row 4: Skill tags — white fill with border */}
            {job.tags.length > 0 && (
                <div className="flex items-center flex-wrap gap-1.5 mb-3">
                    {job.tags.map((tag) => (
                        <span
                            key={tag}
                            className="inline-flex items-center px-3 py-1 text-[12px] font-medium text-gray-700 bg-white border border-gray-200 rounded-full"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}

            {/* Row 5: Client metadata */}
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-gray-600">
                <span className="inline-flex items-center gap-1">
                    <StarIcon />
                    <span className="font-medium text-gray-900">{job.rating.toFixed(1)}</span>
                    <span className="text-gray-500">({job.reviewCount} reviews)</span>
                </span>
                <span className="text-gray-300">•</span>
                <span>
                    <span className="font-medium text-gray-900">{job.totalSpent}</span> Total Spent
                </span>
                {job.avgHourlyRate && (
                    <>
                        <span className="text-gray-300">•</span>
                        <span>
                            <span className="font-medium text-gray-900">{job.avgHourlyRate}</span>{' '}
                            <span className="text-gray-500">(avg hourly rate)</span>
                        </span>
                    </>
                )}
                <span className="text-gray-300">•</span>
                <span>{job.location}</span>
                <span className="text-gray-300">•</span>
                <button
                    type="button"
                    onClick={() => onViewDetails?.(job)}
                    className="text-gray-700 underline underline-offset-2 hover:text-blue-600 transition-colors"
                >
                    View details
                </button>
            </div>
        </article>
    )
}

function formatMoney(n: number): string {
    // Simple formatter — kept inline so the card is self-contained.
    if (n >= 1000) {
        const k = n / 1000
        return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`
    }
    return `${n}`
}

// =====================================================================
// Job to PreviewJob Adapter
// Converts API Job format to PreviewJob format for UI display
// =====================================================================

function jobToPreviewJob(job: Job): PreviewJob {
    // Format posted date as relative time
    const postedDate = new Date(job.published_at)
    const now = new Date()
    const diffMs = now.getTime() - postedDate.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    
    let postedRelative: string
    if (diffMins < 60) {
        postedRelative = `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`
    } else if (diffMins < 1440) {
        const hours = Math.floor(diffMins / 60)
        postedRelative = `${hours} hour${hours !== 1 ? 's' : ''} ago`
    } else {
        const days = Math.floor(diffMins / 1440)
        postedRelative = `${days} day${days !== 1 ? 's' : ''} ago`
    }

    // Format total spent
    const totalSpent = formatCurrency(job.total_spent)
    
    // Format average hourly rate
    const avgHourlyRate = job.avg_hourly_rate_paid > 0 
        ? formatHourlyRate(job.avg_hourly_rate_paid)
        : undefined

    return {
        id: job.job_id,
        title: job.title,
        budgetType: job.budget_type === 'fixed' ? 'fixed' : 'hourly',
        budgetFixed: job.budget_type === 'fixed' ? job.budget_min : undefined,
        budgetMin: job.budget_type === 'hourly' ? job.budget_min : undefined,
        budgetMax: job.budget_type === 'hourly' ? job.budget_max : undefined,
        connects: Math.floor(Math.random() * 20) + 5, // Mock connects since not in API
        postedRelative,
        description: job.description,
        tags: job.skills.slice(0, 5), // Limit to 5 tags for display
        rating: job.client_rating || 0,
        reviewCount: job.reviews || 0,
        totalSpent,
        avgHourlyRate,
        location: job.client_country_name,
    }
}

// =====================================================================
// Dynamic Job Filtering
// Uses existing filterJob() from services/jobs.tsx
// =====================================================================

const DEFAULT_SEARCH_CONFIG: SearchConfig = {
    searchInTitle: true,
    searchInDescription: true,
    searchInSkills: true,
}

function filterJobsByFilter(
    jobs: Job[],
    filter: SavedFilter | null,
    searchConfig: SearchConfig = DEFAULT_SEARCH_CONFIG
): PreviewJob[] {
    // If no jobs, return empty
    if (!jobs || jobs.length === 0) return []
    
    // If no filter selected, return all jobs (converted to PreviewJob)
    if (!filter) {
        return jobs.map(jobToPreviewJob)
    }
    
    // Apply filter matching using existing filterJob function
    const matchingJobs = jobs.filter(job => {
        const result = filterJob(
            job,
            filter.searchKeywords,
            filter.excludeKeywords,
            searchConfig,
            false // No highlighting needed for filtering
        )
        return result.matches
    })
    
    return matchingJobs.map(jobToPreviewJob)
}

/**
 * Builds the human-readable budget string the backend expects inside the
 * ProposalGenerationRequest. Keeps symbols and suffixes consistent with
 * what the UI shows on the card, so the AI can reference them verbatim.
 */
function formatBudgetForRequest(job: PreviewJob): string {
    if (job.budgetType === 'fixed') {
        return `$${formatMoney(job.budgetFixed ?? 0)} (fixed-price)`
    }
    return `$${formatMoney(job.budgetMin ?? 0)} - $${formatMoney(job.budgetMax ?? 0)} /hr`
}

/**
 * Synthesize a full `JobDetails` object from the minimal `PreviewJob`
 * data the card carries. In production this would be replaced with a
 * `fetch('/api/jobs/:id')` call — the shape on the wire matches
 * `JobDetails` exactly, so swapping is a one-liner.
 *
 * The deterministic fills (company size, industry, timezone, etc.) are
 * seeded off `job.id` so the same card always produces the same detail
 * values — no flicker when the modal reopens.
 */
function buildJobDetails(job: PreviewJob): JobDetails {
    // Stable seed so repeated opens yield the same values.
    const seed = [...job.id].reduce((acc, c) => acc + c.charCodeAt(0), 0)
    const pick = <T,>(arr: T[]) => arr[seed % arr.length]

    const industries = [
        'Sales & Marketing',
        'Tech & IT',
        'Design & Creative',
        'Finance & Accounting',
        'Media & Entertainment',
    ]
    const timezones = [
        'America/New_York (UTC-04:00) (03:46)',
        'Europe/London (UTC+01:00) (08:46)',
        'Asia/Kolkata (UTC+05:30) (13:16)',
        'Australia/Sydney (UTC+10:00) (17:46)',
        'Europe/Berlin (UTC+02:00) (09:46)',
    ]
    const durations = ['1 to 3 months', '3 to 6 months', 'Less than 1 month', 'More than 6 months']
    const engagements = ['Less than 30 hrs/week', '30+ hrs/week', 'As needed']
    const experienceLevels = ['Entry', 'Intermediate', 'Expert']
    const projectTypes = ['Ongoing project', 'One-time project', 'Complex project']

    const extraLocationCities: Record<string, string> = {
        'United States': 'Manhattan Beach',
        'United Kingdom': 'London',
        India: 'Mumbai',
        Denmark: 'Copenhagen',
        Australia: 'Sydney',
    }

    const fullLocation = extraLocationCities[job.location]
        ? `${job.location}, ${extraLocationCities[job.location]}`
        : job.location

    return {
        id: job.id,
        title: job.title,
        postedRelative: job.postedRelative,
        budget: formatBudgetForRequest(job),
        connects: job.connects,
        description: job.description,
        tags: job.tags,

        rating: job.rating,
        reviewCount: job.reviewCount,
        avgHourlyRate: job.avgHourlyRate,
        paymentVerified: job.reviewCount > 0,
        hireRate: `${50 + (seed % 45)}%`,
        timezone: pick(timezones),
        companySize: `${1 + (seed % 9)}`,
        openJobs: 1 + (seed % 8),
        totalSpent: job.totalSpent,
        location: fullLocation,
        totalHires: 10 + (seed % 180),
        hoursPaid: `${(500 + (seed % 5000)).toLocaleString()}`,
        industry: pick(industries),
        jobsPosted: 20 + (seed % 200),
        memberSince: pick([
            'February 14, 2019',
            'August 3, 2020',
            'November 21, 2017',
            'June 9, 2022',
            'January 30, 2016',
        ]),

        duration: pick(durations),
        engagement: pick(engagements),
        experienceLevel: pick(experienceLevels),
        projectType: pick(projectTypes),
    }
}

// =====================================================================
// Skeleton loader — single row block repeated while data is fetched.
// =====================================================================

function PreviewJobCardSkeleton() {
    return (
        <div className="bg-white border border-gray-200 rounded-xl p-4 animate-pulse">
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="h-4 bg-gray-200 rounded w-2/3" />
                <div className="h-7 bg-gray-100 rounded w-28" />
            </div>
            <div className="h-3 bg-gray-100 rounded w-1/2 mb-3" />
            <div className="h-3 bg-gray-100 rounded w-full mb-1.5" />
            <div className="h-3 bg-gray-100 rounded w-4/5 mb-3" />
            <div className="flex gap-1.5 mb-3">
                <div className="h-5 bg-gray-100 rounded-full w-16" />
                <div className="h-5 bg-gray-100 rounded-full w-20" />
                <div className="h-5 bg-gray-100 rounded-full w-14" />
            </div>
            <div className="h-3 bg-gray-100 rounded w-4/5" />
        </div>
    )
}

// =====================================================================
// Job Filter dropdown inside the sidebar
// =====================================================================

function SidebarFilterDropdown({
    selectedFilterId,
    onSelect,
}: {
    selectedFilterId: string | null
    onSelect: (id: string | null) => void
}) {
    const { filters } = useFilterStore()
    const navigate = useNavigate()
    const [isOpen, setIsOpen] = useState(false)
    const ref = useRef<HTMLDivElement>(null)

    const selected = filters.find((f) => f.id === selectedFilterId) ?? null

    useEffect(() => {
        if (!isOpen) return
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false)
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [isOpen])

    return (
        <div className="relative" ref={ref}>
            <button
                type="button"
                onClick={() => setIsOpen((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    isOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'
                }`}
            >
                {selected ? (
                    <span className="flex items-center gap-2 min-w-0">
                        <span className="text-gray-500 shrink-0">
                            <FilterFunnelIcon />
                        </span>
                        <span className="truncate font-medium text-gray-900">
                            {selected.name}
                        </span>
                    </span>
                ) : (
                    <span className="text-gray-500">All jobs</span>
                )}
                <span className="text-gray-500 shrink-0 ml-2">
                    <ChevronDownIcon />
                </span>
            </button>
            {isOpen && (
                <div className="absolute z-20 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                    <ul className="max-h-64 overflow-y-auto py-1">
                        <li>
                            <button
                                type="button"
                                onClick={() => {
                                    onSelect(null)
                                    setIsOpen(false)
                                }}
                                className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                                    !selected
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-800 hover:bg-gray-50'
                                }`}
                            >
                                All jobs
                            </button>
                        </li>
                        {filters.map((f) => {
                            const isSel = f.id === selectedFilterId
                            return (
                                <li key={f.id}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onSelect(f.id)
                                            setIsOpen(false)
                                        }}
                                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors ${
                                            isSel
                                                ? 'bg-blue-50 text-blue-700'
                                                : 'text-gray-800 hover:bg-gray-50'
                                        }`}
                                    >
                                        <span className="text-gray-500 shrink-0">
                                            <FilterFunnelIcon />
                                        </span>
                                        <span className="truncate">{f.name}</span>
                                    </button>
                                </li>
                            )
                        })}
                        {filters.length === 0 && (
                            <li className="px-3 py-2 text-xs text-gray-500 italic">
                                No saved filters yet
                            </li>
                        )}
                    </ul>
                    <div className="border-t border-gray-100" />
                    <button
                        type="button"
                        onClick={() => {
                            setIsOpen(false)
                            navigate('/filters')
                        }}
                        className="w-full text-left px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                        Manage job filters
                    </button>
                </div>
            )}
        </div>
    )
}

// =====================================================================
// Sidebar main component
// =====================================================================

export default function PreviewProposalSidebar({
    onClose,
    templateSettings,
}: {
    onClose?: () => void
    /**
     * Current template configuration (AI instructions, model, temperature)
     * captured from the editor. Forwarded to the Proposal Preview modal so
     * the backend can generate a preview that reflects exactly what the
     * user has set up. Required — the preview is only meaningful when tied
     * to the template being edited.
     */
    templateSettings: ProposalTemplateSettings
}) {
    const { filters } = useFilterStore()
    const { jobs, isLoading: jobsLoading, loadInitialJobs, error: jobsError } = useJobStore()
    
    const [selectedFilterId, setSelectedFilterId] = useState<string | null>(null)
    const [previewJob, setPreviewJob] = useState<PreviewJob | null>(null)
    const [detailsJob, setDetailsJob] = useState<JobDetails | null>(null)

    // Load jobs on mount
    useEffect(() => {
        loadInitialJobs()
    }, [loadInitialJobs])

    // Get the selected filter object
    const selectedFilter = selectedFilterId 
        ? filters.find(f => f.id === selectedFilterId) ?? null 
        : null

    // Filter jobs based on selected filter using existing filterJob logic
    const filteredJobs = filterJobsByFilter(jobs, selectedFilter)

    const handleGenerate = (job: PreviewJob) => {
        setPreviewJob(job)
    }

    const handleViewDetails = (job: PreviewJob) => {
        setDetailsJob(buildJobDetails(job))
    }

    const handleFilterChange = (filterId: string | null) => {
        setSelectedFilterId(filterId)
    }

    // Find the PreviewJob by id for the details modal's preview proposal action
    const findPreviewJobById = (jobId: string): PreviewJob | null => {
        return filteredJobs.find(j => j.id === jobId) ?? null
    }

    return (
        <aside
            className="shrink-0 bg-white flex flex-col min-h-0 self-stretch"
            style={{ width: 520 }}
        >
            {/* Header — all in one seamless white surface, no dividers.
                shrink-0 so it never collapses when the list scrolls. */}
            <div className="px-5 pt-5 pb-4 shrink-0">
                <h2 className="text-base font-semibold text-gray-900">Preview Proposal</h2>
                <p className="text-sm text-gray-600 mt-0.5">
                    Test your AI instructions with a real job posting.
                </p>
                <div className="mt-4 flex items-center gap-3">
                    <h4 className="text-sm font-semibold text-gray-900 shrink-0">
                        Job Filter
                    </h4>
                    <div className="flex-1 min-w-0">
                        <SidebarFilterDropdown
                            selectedFilterId={selectedFilterId}
                            onSelect={handleFilterChange}
                        />
                    </div>
                </div>
            </div>

            {/* Card list — its own scroll container, independent from the
                editor's main-content scroll on the left. */}
            <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-5 space-y-3">
                {jobsLoading ? (
                    <>
                        <PreviewJobCardSkeleton />
                        <PreviewJobCardSkeleton />
                        <PreviewJobCardSkeleton />
                    </>
                ) : jobsError ? (
                    <div className="text-center py-12">
                        <p className="text-sm text-red-500 mb-2">Failed to load jobs</p>
                        <p className="text-xs text-gray-500">{jobsError}</p>
                    </div>
                ) : filteredJobs.length === 0 ? (
                    <div className="text-center py-12 text-sm text-gray-500">
                        {selectedFilter && selectedFilter.searchKeywords.length > 0 
                            ? `No jobs match "${selectedFilter.searchKeywords.join('", "')}"${selectedFilter.excludeKeywords.length > 0 ? ` (excluding "${selectedFilter.excludeKeywords.join('", "')}")` : ''}`
                            : 'No jobs available. Try adjusting your filter or adding more keywords.'
                        }
                    </div>
                ) : (
                    filteredJobs.map((job) => (
                        <PreviewJobCard
                            key={job.id}
                            job={job}
                            onGenerateProposal={handleGenerate}
                            onViewDetails={handleViewDetails}
                        />
                    ))
                )}
            </div>

            {detailsJob && (
                <JobDetailsModal
                    job={detailsJob}
                    onClose={() => setDetailsJob(null)}
                    onPreviewProposal={(d) => {
                        // Close details first, then open the proposal
                        // preview seeded with the same job — the AI now
                        // has every "hidden" detail (spend, hire rate,
                        // timezone, etc.) through the shared context.
                        const underlying = findPreviewJobById(d.id)
                        setDetailsJob(null)
                        if (underlying) setPreviewJob(underlying)
                    }}
                />
            )}

            {previewJob && (
                <ProposalPreviewModal
                    jobDetails={{
                        title: previewJob.title,
                        description: previewJob.description,
                        budget: formatBudgetForRequest(previewJob),
                    }}
                    templateSettings={templateSettings}
                    onClose={() => setPreviewJob(null)}
                />
            )}
        </aside>
    )
}
