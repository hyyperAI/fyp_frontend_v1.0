import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronDown, Folder, PanelLeftClose, Bookmark } from 'lucide-react'
import JobTableHeader from './JobTableHeader.tsx'
import ExpandableJobRow, { AccordionProvider } from './ExpandableJobRow.tsx'
import { getJobRowsData, type JobRowData } from './JobTasksTable.tsx'
import { useSavedProjectStore } from './SavedProjectStore.tsx'
import { useJobStatusStore } from './JobStatusStore.tsx'

// ---------------------------------------------------------------------------
// Sidebar filter keys — one per engagement state a job row can surface on
// this page. "Blocked" is intentionally excluded per the product spec: we
// only show jobs the user has actively engaged with.
// ---------------------------------------------------------------------------

type FilterKey = 'viewed' | 'applied' | 'replied' | 'hired' | 'saved'

interface SidebarFilter {
    key: FilterKey
    label: string
}

const SIDEBAR_FILTERS: SidebarFilter[] = [
    { key: 'viewed', label: 'Viewed' },
    { key: 'applied', label: 'Applied' },
    { key: 'replied', label: 'Replied' },
    { key: 'hired', label: 'Hired' },
    { key: 'saved', label: 'Saved' },
]

// ---------------------------------------------------------------------------
// Empty state — mirrors the "Your visual rules" card from Job Filters.
// ---------------------------------------------------------------------------

function EmptyState() {
    const navigate = useNavigate()
    return (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center border border-gray-200 rounded-lg bg-white">
            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mb-5 text-blue-600">
                <Bookmark size={26} strokeWidth={1.75} />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Your visual rules</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-md leading-relaxed">
                You haven't saved any projects yet. Start by creating a filter or
                marking jobs as saved.
            </p>
            <button
                type="button"
                onClick={() => navigate('/filters')}
                className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
                Create filter
            </button>
        </div>
    )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function SavedProjectsPage() {
    const navigate = useNavigate()
    const { isSaved } = useSavedProjectStore()
    const { getJobStatus } = useJobStatusStore()

    // All jobs ever seen — this is the "jobs database" for the app. We
    // reuse the same data source that drives the dashboard so any job the
    // user interacts with there is eligible to appear here.
    const allJobs = useMemo<JobRowData[]>(() => getJobRowsData(), [])

    // Sidebar filter state — every key defaults on so users land on the
    // full saved / engaged library.
    const [activeFilters, setActiveFilters] = useState<Record<FilterKey, boolean>>({
        viewed: true,
        applied: true,
        replied: true,
        hired: true,
        saved: true,
    })

    // The library for this page is anything the user has engaged with —
    // saved OR tagged as viewed / applied / replied / hired.
    const engagedJobs = useMemo(() => {
        return allJobs.filter((job) => {
            const status = getJobStatus(job.rowId)
            const statusMatches =
                status === 'viewed' ||
                status === 'applied' ||
                status === 'replied' ||
                status === 'hired'
            return isSaved(job.rowId) || statusMatches
        })
    }, [allJobs, isSaved, getJobStatus])

    // Counts for the sidebar are always computed off the engaged library,
    // not the currently-filtered view, so the numbers stay stable as the
    // user toggles checkboxes.
    const counts = useMemo(() => {
        const c: Record<FilterKey, number> = {
            viewed: 0,
            applied: 0,
            replied: 0,
            hired: 0,
            saved: 0,
        }
        for (const job of engagedJobs) {
            const status = getJobStatus(job.rowId)
            if (status === 'viewed') c.viewed++
            if (status === 'applied') c.applied++
            if (status === 'replied') c.replied++
            if (status === 'hired') c.hired++
            if (isSaved(job.rowId)) c.saved++
        }
        return c
    }, [engagedJobs, getJobStatus, isSaved])

    // Jobs actually displayed — apply OR logic across the active sidebar
    // filters. If nothing is checked, show nothing.
    const visibleJobs = useMemo(() => {
        const anyActive =
            activeFilters.viewed ||
            activeFilters.applied ||
            activeFilters.replied ||
            activeFilters.hired ||
            activeFilters.saved
        if (!anyActive) return []

        return engagedJobs.filter((job) => {
            const status = getJobStatus(job.rowId)
            if (activeFilters.viewed && status === 'viewed') return true
            if (activeFilters.applied && status === 'applied') return true
            if (activeFilters.replied && status === 'replied') return true
            if (activeFilters.hired && status === 'hired') return true
            if (activeFilters.saved && isSaved(job.rowId)) return true
            return false
        })
    }, [engagedJobs, activeFilters, getJobStatus, isSaved])

    const toggleFilter = (key: FilterKey) => {
        setActiveFilters((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const projectCount = visibleJobs.length
    const hasLibrary = engagedJobs.length > 0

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

                    {/* Filter list */}
                    <div className="px-4 py-4">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">
                            Filter projects
                        </h3>
                        <ul className="space-y-2">
                            {SIDEBAR_FILTERS.map((f) => {
                                const count = counts[f.key]
                                const checked = activeFilters[f.key]
                                return (
                                    <li key={f.key}>
                                        <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                                            <input
                                                type="checkbox"
                                                checked={checked}
                                                onChange={() => toggleFilter(f.key)}
                                                className="sr-only"
                                            />
                                            <span
                                                className="inline-flex items-center justify-center shrink-0 transition-colors"
                                                style={{
                                                    width: 16,
                                                    height: 16,
                                                    borderRadius: 4,
                                                    border: `1.5px solid ${
                                                        checked ? '#2563EB' : '#D1D5DB'
                                                    }`,
                                                    backgroundColor: checked ? '#2563EB' : '#FFFFFF',
                                                }}
                                            >
                                                {checked && (
                                                    <svg
                                                        width="10"
                                                        height="10"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="#fff"
                                                        strokeWidth="4"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    >
                                                        <polyline points="20 6 9 17 4 12" />
                                                    </svg>
                                                )}
                                            </span>
                                            <span className="text-sm text-gray-700 group-hover:text-gray-900">
                                                {f.label}
                                            </span>
                                            {count > 0 && (
                                                <span className="ml-auto text-xs text-gray-400">
                                                    {count}
                                                </span>
                                            )}
                                        </label>
                                    </li>
                                )
                            })}
                        </ul>
                    </div>
                </aside>

                {/* ------------------------------------------------- Main */}
                <section className="flex-1 min-w-0">
                    {/* Toolbar */}
                    <div className="flex items-center justify-between px-6 py-3 border-b border-gray-200">
                        <div className="flex items-center gap-2">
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
                        </div>
                    </div>

                    {/* Content */}
                    <div className="px-6 py-4">
                        {!hasLibrary ? (
                            <EmptyState />
                        ) : visibleJobs.length === 0 ? (
                            <div className="py-16 text-center text-sm text-gray-500">
                                No projects match the current filters.
                            </div>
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
