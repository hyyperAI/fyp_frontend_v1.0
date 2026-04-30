import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Folder, PanelLeftClose, Bookmark, Filter, X, Loader2 } from 'lucide-react'
import JobTableHeader from './JobTableHeader.tsx'
import ExpandableJobRow, { AccordionProvider } from './ExpandableJobRow.tsx'
import { useSavedProjectStore } from './SavedProjectStore.tsx'
import { useSavedFilterProjectStore } from './SavedFilterProjectStore.tsx'
import { useJobStatusStore } from './JobStatusStore.tsx'
import { useJobStore } from './JobStore.tsx'
import { useFilterStore, type SavedFilter } from './FilterStore.tsx'
import { formatCurrency, formatHourlyRate, getReviewCount, getClientRank, type Job } from '../services/jobs'

// ---------------------------------------------------------------------------
// Helper functions
// ---------------------------------------------------------------------------

function formatPublishedDate(dateString: string): string {
    if (!dateString) return 'Unknown';
    const publishedDate = new Date(dateString);
    if (isNaN(publishedDate.getTime())) return 'Unknown';
    const now = new Date();
    const diffMs = now.getTime() - publishedDate.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
}

function formatRegisteredDate(dateString: string | null | undefined): string {
    if (!dateString) return 'Unknown';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Unknown';
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    } catch {
        return 'Unknown';
    }
}

const countryFlagMap: Record<string, string> = {
    'United States': '🇺🇸',
    'USA': '🇺🇸',
    'Canada': '🇨🇦',
    'United Kingdom': '🇬🇧',
    'UK': '🇬🇧',
    'Germany': '🇩🇪',
    'France': '🇫🇷',
    'Australia': '🇦🇺',
    'India': '🇮🇳',
    'Singapore': '🇸🇬',
    'Japan': '🇯🇵',
    'Brazil': '🇧🇷',
    'Netherlands': '🇳🇱',
    'Spain': '🇪🇸',
    'Sweden': '🇸🇪',
    'South Korea': '🇰🇷',
    'Mexico': '🇲🇽',
    'China': '🇨🇳',
    'Russia': '🇷🇺',
    'Ukraine': '🇺🇦',
    'Poland': '🇵🇱',
    'Italy': '🇮🇹',
    'Switzerland': '🇨🇭',
    'Austria': '🇦🇹',
    'Belgium': '🇧🇪',
    'Denmark': '🇩🇰',
    'Norway': '🇳🇴',
    'Finland': '🇫🇮',
    'Ireland': '🇮🇪',
    'New Zealand': '🇳🇿',
    'Indonesia': '🇮🇩',
    'UAE': '🇦🇪',
    'United Arab Emirates': '🇦🇪',
};

function getCountryFlag(countryName: string | null | undefined): string {
    if (!countryName) return '🌍';
    return countryFlagMap[countryName] || '🌍';
}

interface JobRowData {
    rowId: string;
    rowVariant: "even" | "odd";
    title: React.ReactNode;
    budget: React.ReactNode;
    published: string;
    dropdownInvokerId: string;
    clientRankData: {
        rankLevel: 1 | 2 | 3 | 4 | 5;
        paymentVerified: boolean;
        totalSpent: string;
        hires: number;
        jobsPosted: number;
        hireRate: number;
        openJobs: number;
        starRating: number;
        reviewCount: number;
        registeredDate: string;
        country: string;
        countryFlag: string;
        localTime: string;
        city: string | undefined;
    };
    jobData: {
        requiredConnects: number;
        rating: number;
        reviewCount: number;
        totalSpent: string;
        avgHourlyRate: string;
        clientLocation: string;
        countryFlag: string;
        description: string[];
        clientQuestions: string[];
        skills: { name: string; highlighted: boolean }[];
        hoursPerWeek: string;
        duration: string;
        expertiseLevel: string;
        projectType: string;
        clientWorkHistory: number;
        category: string;
        platformUrl: string;
    };
}

function mapJobToRowData(job: Job, index: number): JobRowData {
    const rowVariant = index % 2 === 0 ? "even" : "odd";
    const dropdownInvokerId = `saved-projects-${job.job_id}`;
    
    const budgetDisplay = job.budget_display || (
        job.budget_min && job.budget_max 
            ? `$${job.budget_min} - $${job.budget_max}`
            : job.budget_min 
                ? `$${job.budget_min}`
                : 'not specified'
    );
    
    const isBudgetRange = job.budget_min && job.budget_max;
    
    const totalSpentFormatted = formatCurrency(job.total_spent);
    const avgRateFormatted = formatHourlyRate(job.avg_hourly_rate_paid);
    const reviewCount = getReviewCount(job.reviews);
    const clientRating = job.client_rating ?? 0;
    const rankLevel = getClientRank(clientRating);
    
    return {
        rowId: job.job_id,
        rowVariant,
        title: job.title,
        budget: isBudgetRange ? (
            <div className="opacity-fade flex items-center gap-1 justify-start">
                <strong className="align-middle text-red-500">{budgetDisplay}</strong>
                {job.budget_type && <span className="text-xs text-gray-500">/ hr</span>}
            </div>
        ) : (
            <span className="opacity-fade text-xs text-gray-500">{budgetDisplay}</span>
        ),
        published: formatPublishedDate(job.published_at),
        dropdownInvokerId,
        clientRankData: {
            rankLevel: rankLevel,
            paymentVerified: job.payment_verified ?? false,
            totalSpent: totalSpentFormatted === '-' ? '-' : `${totalSpentFormatted} Spent`,
            hires: job.total_hires ?? 0,
            jobsPosted: job.total_hires ?? 0,
            hireRate: 0,
            openJobs: 0,
            starRating: clientRating,
            reviewCount: reviewCount,
            registeredDate: formatRegisteredDate(job.registered_at),
            country: job.client_country_name ?? 'Unknown',
            countryFlag: getCountryFlag(job.client_country_name),
            localTime: '',
            city: undefined,
        },
        jobData: {
            requiredConnects: 10,
            rating: clientRating,
            reviewCount: reviewCount,
            totalSpent: totalSpentFormatted,
            avgHourlyRate: avgRateFormatted,
            clientLocation: job.client_country_name ?? 'Unknown',
            countryFlag: getCountryFlag(job.client_country_name),
            description: job.description ? [job.description] : ['No description available'],
            clientQuestions: job.client_questions ?? [],
            skills: job.skills ? job.skills.map((skill, i) => ({ 
                name: skill, 
                highlighted: i < 3 
            })) : [],
            hoursPerWeek: job.engagement ?? 'Not specified',
            duration: job.duration ?? 'Not specified',
            expertiseLevel: job.experience_level ?? 'Intermediate',
            projectType: job.job_type ?? 'Not specified',
            clientWorkHistory: job.client_work_history ?? 0,
            category: job.categories ? job.categories[0] ?? 'Not specified' : 'Not specified',
            platformUrl: job.platform_url ?? '',
        },
    };
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState({ message }: { message?: string }) {
    const navigate = useNavigate()
    return (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center border border-gray-200 rounded-lg bg-white">
            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mb-5 text-blue-600">
                <Bookmark size={26} strokeWidth={1.75} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No saved projects</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-md leading-relaxed">
                {message || "You haven't saved any projects in this filter yet. Start by saving jobs from the job listings."}
            </p>
            <button
                type="button"
                onClick={() => navigate('/filters')}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
                Go to Filters
            </button>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Filter Selector Dropdown
// ---------------------------------------------------------------------------

interface FilterSelectorProps {
    filters: SavedFilter[]
    selectedFilterId: string | null
    onSelectFilter: (filterId: string | null) => void
    savedProjectsCounts: Record<string, number>
}

function FilterSelector({ filters, selectedFilterId, onSelectFilter, savedProjectsCounts }: FilterSelectorProps) {
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useCallback((node: HTMLDivElement | null) => {
        if (node !== null) {
            const handleClickOutside = (e: MouseEvent) => {
                if (!node.contains(e.target as Node)) {
                    setIsOpen(false)
                }
            }
            document.addEventListener('mousedown', handleClickOutside)
            return () => document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])
    
    const selectedFilter = filters.find(f => f.id === selectedFilterId)
    
    return (
        <div className="relative" ref={dropdownRef as any}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
            >
                <Filter size={14} className="text-gray-500" />
                <span className="max-w-[120px] truncate">
                    {selectedFilter?.name || 'Select Filter'}
                </span>
                <ChevronDown size={14} className={`text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isOpen && (
                <div 
                    className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg py-1 z-50 shadow-lg min-w-[200px]"
                    style={{ boxShadow: '0 10px 30px -8px rgba(15,23,42,0.18)' }}
                >
                    <button
                        type="button"
                        onClick={() => { onSelectFilter(null); setIsOpen(false); }}
                        className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-gray-50 ${selectedFilterId === null ? 'text-blue-700 bg-blue-50' : 'text-gray-700'}`}
                    >
                        <span>All Projects</span>
                        <span className="text-xs text-gray-400">Global</span>
                    </button>
                    
                    <div className="border-t border-gray-100 my-1" />
                    
                    {filters.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">
                            No filters available
                        </div>
                    ) : (
                        filters.map((filter) => {
                            const count = savedProjectsCounts[filter.id] || 0
                            return (
                                <button
                                    key={filter.id}
                                    type="button"
                                    onClick={() => { onSelectFilter(filter.id); setIsOpen(false); }}
                                    className={`w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-gray-50 ${selectedFilterId === filter.id ? 'text-blue-700 bg-blue-50' : 'text-gray-700'}`}
                                >
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${filter.status === 'Active' ? 'bg-green-500' : filter.status === 'Paused' ? 'bg-yellow-500' : 'bg-gray-400'}`} />
                                        <span className="max-w-[140px] truncate">{filter.name}</span>
                                    </div>
                                    {count > 0 && (
                                        <span className="text-xs text-gray-400">{count}</span>
                                    )}
                                </button>
                            )
                        })
                    )}
                </div>
            )}
        </div>
    )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function SavedProjectsPage() {
    const navigate = useNavigate()
    const { jobs, loadInitialJobs, isLoading: jobsLoading } = useJobStore()
    const { getJobStatus } = useJobStatusStore()
    const { filters, filtersLoading, filtersError, fetchFilters } = useFilterStore()
    const { getSavedProjectsForFilter, toggleProjectInFilter } = useSavedFilterProjectStore()

    const [selectedFilterId, setSelectedFilterId] = useState<string | null>(null)
    const [isTransitioning, setIsTransitioning] = useState(false)

    useEffect(() => {
        fetchFilters()
    }, [fetchFilters])

    useEffect(() => {
        loadInitialJobs()
    }, [loadInitialJobs])

    const handleFilterSelect = useCallback((filterId: string | null) => {
        setIsTransitioning(true)
        setSelectedFilterId(filterId)
        setTimeout(() => setIsTransitioning(false), 300)
    }, [])

    const allJobs = useMemo<JobRowData[]>(() => {
        return jobs.map((job, index) => mapJobToRowData(job, index))
    }, [jobs])

    const savedProjectsCounts = useMemo(() => {
        const counts: Record<string, number> = {}
        filters.forEach(filter => {
            counts[filter.id] = getSavedProjectsForFilter(filter.id).length
        })
        console.log('[SavedProjects] Jobs per filter:', counts)
        console.log('[SavedProjects] All jobs from JobStore:', jobs.length, jobs.map(j => ({ id: j.job_id, title: j.title })))
        return counts
    }, [filters, getSavedProjectsForFilter, jobs])

    const visibleJobs = useMemo(() => {
        if (selectedFilterId === null) {
            return allJobs
        }
        const savedProjectIds = getSavedProjectsForFilter(selectedFilterId)
        return allJobs.filter(job => savedProjectIds.includes(job.rowId))
    }, [allJobs, selectedFilterId, getSavedProjectsForFilter])

    const isLoading = jobsLoading || filtersLoading || isTransitioning
    const hasFilters = filters.length > 0
    const hasJobs = jobs.length > 0

    const projectCount = visibleJobs.length
    const currentFilter = filters.find(f => f.id === selectedFilterId)

    return (
        <main className="flex-1 bg-white">
            <div className="flex">
                {/* ------------------------------------------------ Sidebar */}
                <aside
                    className="shrink-0 border-r border-gray-200 bg-white"
                    style={{ width: 240, minHeight: 'calc(100vh - 120px)' }}
                >
                    {/* Breadcrumb */}
                    <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200">
                        <button
                            type="button"
                            onClick={() => navigate('/filters')}
                            className="inline-flex items-center gap-1.5 px-2 py-1 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        >
                            <Folder size={14} />
                            Filters
                            <ChevronDown size={12} className="text-gray-400" />
                        </button>
                        <span className="text-gray-400">/</span>
                        <span className="text-sm font-medium text-gray-700 truncate">
                            My projects
                        </span>
                    </div>

                    {/* Filter Selector */}
                    <div className="px-4 py-4 border-b border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Filter Selection
                        </h3>
                        {filtersError ? (
                            <div className="text-xs text-red-500 mb-2">
                                Error loading filters
                            </div>
                        ) : null}
                        <FilterSelector
                            filters={filters}
                            selectedFilterId={selectedFilterId}
                            onSelectFilter={handleFilterSelect}
                            savedProjectsCounts={savedProjectsCounts}
                        />
                        
                        {currentFilter && (
                            <div className="mt-3 px-2 py-2 bg-gray-50 rounded-md">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500">Saved in filter:</span>
                                    <span className="text-sm font-medium text-gray-700">
                                        {savedProjectsCounts[currentFilter.id] || 0} projects
                                    </span>
                                </div>
                                <div className="flex items-center justify-between mt-1">
                                    <span className="text-xs text-gray-500">Status:</span>
                                    <span className={`text-xs font-medium ${
                                        currentFilter.status === 'Active' ? 'text-green-600' : 
                                        currentFilter.status === 'Paused' ? 'text-yellow-600' : 'text-gray-600'
                                    }`}>
                                        {currentFilter.status}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Quick Stats */}
                    <div className="px-4 py-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Overview
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Total jobs loaded:</span>
                                <span className="text-xs font-medium text-gray-700">{jobs.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Saved filters:</span>
                                <span className="text-xs font-medium text-gray-700">{filters.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500">Showing:</span>
                                <span className="text-xs font-medium text-gray-700">{projectCount}</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* ------------------------------------------------- Main */}
                <section className="flex-1 min-w-0">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center w-7 h-7 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                                aria-label="Collapse sidebar"
                            >
                                <PanelLeftClose size={16} />
                            </button>
                            <span className="text-sm font-semibold text-gray-900">
                                {projectCount} {projectCount === 1 ? 'project' : 'projects'}
                            </span>
                            {currentFilter && (
                                <span className="text-xs text-gray-500">
                                    in "{currentFilter.name}"
                                </span>
                            )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                            {selectedFilterId && (
                                <button
                                    type="button"
                                    onClick={() => handleFilterSelect(null)}
                                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors"
                                >
                                    <X size={12} />
                                    Clear filter
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-4">
                        {isLoading ? (
                            <div className="py-16 flex flex-col items-center justify-center gap-3">
                                <Loader2 size={24} className="text-gray-400 animate-spin" />
                                <span className="text-sm text-gray-500">Loading projects...</span>
                            </div>
                        ) : filtersError ? (
                            <div className="py-16 flex flex-col items-center justify-center gap-3">
                                <div className="text-red-500 text-sm">Failed to load filters</div>
                                <button
                                    type="button"
                                    onClick={fetchFilters}
                                    className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                                >
                                    Retry
                                </button>
                            </div>
                        ) : !hasJobs ? (
                            <EmptyState message="No jobs available. Please wait for jobs to load from the server." />
                        ) : visibleJobs.length === 0 ? (
                            selectedFilterId ? (
                                <EmptyState message={`No projects saved in "${currentFilter?.name}". Save jobs to this filter to see them here.`} />
                            ) : (
                                <EmptyState message="No projects available." />
                            )
                        ) : (
                            <AccordionProvider>
                                <table className="js-datatable table u-datatable__content u-datatable__trigger mb-0 border-bottom font-size-1 table-sm w-full">
                                    <thead>
                                        <JobTableHeader dataId="0" />
                                    </thead>
                                    <tbody className="js-projects-list overflow-y-auto">
                                        {visibleJobs.map((row) => (
                                            <ExpandableJobRow
                                                key={row.rowId}
                                                rowId={row.rowId}
                                                rowVariant={row.rowVariant}
                                                title={row.title}
                                                budget={row.budget}
                                                published={row.published}
                                                dropdownInvokerId={row.dropdownInvokerId}
                                                clientRankData={row.clientRankData}
                                                jobData={row.jobData}
                                                currentFilterId={selectedFilterId}
                                            />
                                        ))}
                                    </tbody>
                                </table>
                            </AccordionProvider>
                        )}
                    </div>
                </section>
            </div>
        </main>
    )
}

export default SavedProjectsPage