import React, { useState, useRef, useEffect } from 'react'
import Horizontal_ellipsis from './icons/Horizontal_ellipsis.tsx'
import ActionsDropdownMenu from './ActionsDropdownMenu.tsx'
import { useJobStatusStore, type JobStatus } from './JobStatusStore.tsx'
import { useSavedProjectStore } from './SavedProjectStore.tsx'
import { useSavedFilterProjectStore } from './SavedFilterProjectStore.tsx'
import { useFilterStore, type SavedFilter } from './FilterStore.tsx'

const STATUS_ACTIONS: ReadonlyArray<Exclude<JobStatus, null>> = ['viewed', 'applied', 'replied', 'hired'];
const isStatusAction = (action: string): action is Exclude<JobStatus, null> =>
    (STATUS_ACTIONS as readonly string[]).includes(action);

interface ActionsDropdownInvokerProps {
    id: string
    jobId?: string
    currentFilterId?: string | null
}

function ActionsDropdownInvoker({ id, jobId, currentFilterId }: ActionsDropdownInvokerProps) {
    const { getJobStatus, setJobStatus } = useJobStatusStore()
    const { isSaved, toggleSaved } = useSavedProjectStore()
    const { filters } = useFilterStore()
    const { isProjectSavedInFilter, saveProjectToFilter, removeProjectFromFilter, getSavedProjectsForFilter } = useSavedFilterProjectStore()

    const activeStatus = jobId ? getJobStatus(jobId) : null
    const isJobSavedGlobally = jobId ? isSaved(jobId) : false
    
    const savedInFilters = filters.map(filter => ({
        filter,
        isSaved: jobId ? isProjectSavedInFilter(filter.id, jobId) : false
    }))
    
    const isJobSavedInCurrentFilter = currentFilterId && jobId 
        ? isProjectSavedInFilter(currentFilterId, jobId) 
        : false

    const [isOpen, setIsOpen] = useState(false)
    const [showFilterSubmenu, setShowFilterSubmenu] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const submenuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false)
                setShowFilterSubmenu(false)
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen])

    useEffect(() => {
        function handleEscape(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setIsOpen(false)
                setShowFilterSubmenu(false)
            }
        }

        if (isOpen) {
            document.addEventListener('keydown', handleEscape)
        }

        return () => {
            document.removeEventListener('keydown', handleEscape)
        }
    }, [isOpen])

    const handleToggle = (e: React.MouseEvent) => {
        e.stopPropagation()
        setIsOpen(!isOpen)
        setShowFilterSubmenu(false)
    }

    const handleSaveToFilter = (filterId: string) => {
        console.log('[SaveDebug] handleSaveToFilter called:', { filterId, jobId })
        if (jobId) {
            console.log('[SaveDebug] Calling saveProjectToFilter:', { filterId, jobId })
            saveProjectToFilter(filterId, jobId)
        }
        setShowFilterSubmenu(false)
        setIsOpen(false)
    }

    const handleRemoveFromFilter = (filterId: string) => {
        if (jobId) {
            removeProjectFromFilter(filterId, jobId)
        }
        setShowFilterSubmenu(false)
        setIsOpen(false)
    }

    const handleSaveToCurrentFilter = () => {
        console.log('[SaveDebug] handleSaveToCurrentFilter called:', { currentFilterId, jobId })
        if (jobId && currentFilterId) {
            console.log('[SaveDebug] Calling saveProjectToFilter for current filter:', { currentFilterId, jobId })
            saveProjectToFilter(currentFilterId, jobId)
        } else {
            console.log('[SaveDebug] Cannot save - missing currentFilterId or jobId:', { currentFilterId, jobId })
        }
        setShowFilterSubmenu(false)
        setIsOpen(false)
    }

    const handleRemoveFromCurrentFilter = () => {
        if (jobId && currentFilterId) {
            removeProjectFromFilter(currentFilterId, jobId)
        }
        setShowFilterSubmenu(false)
        setIsOpen(false)
    }

    const handleAction = (action: string) => {
        if (jobId && isStatusAction(action)) {
            setJobStatus(jobId, action)
            return
        }
        if (action === 'save-submenu') {
            setShowFilterSubmenu(!showFilterSubmenu)
            return
        }
        if (action === 'save-current') {
            if (isJobSavedInCurrentFilter) {
                handleRemoveFromCurrentFilter()
            } else {
                handleSaveToCurrentFilter()
            }
            return
        }
        if (action === 'save-global') {
            toggleSaved(jobId!)
            return
        }
        console.log(`Action: ${action}`)
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                id={id}
                type="button"
                className={`
                    p-1.5 rounded transition-all duration-150
                    ${isOpen
                        ? 'text-gray-700 bg-gray-200'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                    }
                    active:bg-gray-200 active:scale-95
                `}
                aria-label="More actions"
                aria-expanded={isOpen}
                aria-haspopup="menu"
                onClick={handleToggle}
            >
                <Horizontal_ellipsis />
            </button>
            
            {isOpen && !showFilterSubmenu && (
                <ActionsDropdownMenu
                    isOpen={isOpen}
                    onClose={() => { setIsOpen(false); setShowFilterSubmenu(false); }}
                    onAction={handleAction}
                    activeStatus={activeStatus}
                    isSaved={isJobSavedGlobally}
                    savedInFilters={savedInFilters}
                    hasCurrentFilter={!!currentFilterId}
                    isSavedInCurrentFilter={isJobSavedInCurrentFilter}
                    onOpenFilterSubmenu={() => setShowFilterSubmenu(true)}
                />
            )}
            
            {isOpen && showFilterSubmenu && (
                <FilterSubmenu
                    ref={submenuRef}
                    filters={filters}
                    jobId={jobId}
                    currentFilterId={currentFilterId}
                    savedInFilters={savedInFilters}
                    onSaveToFilter={handleSaveToFilter}
                    onRemoveFromFilter={handleRemoveFromFilter}
                    onBack={() => setShowFilterSubmenu(false)}
                    onClose={() => { setIsOpen(false); setShowFilterSubmenu(false); }}
                />
            )}
        </div>
    )
}

interface FilterSubmenuProps {
    filters: SavedFilter[]
    jobId?: string
    currentFilterId?: string | null
    savedInFilters: { filter: SavedFilter; isSaved: boolean }[]
    onSaveToFilter: (filterId: string) => void
    onRemoveFromFilter: (filterId: string) => void
    onBack: () => void
    onClose: () => void
}

interface FilterSubmenuRef {
    contains(element: Element | Node | null): boolean
}

const FilterSubmenu = React.forwardRef<FilterSubmenuRef, FilterSubmenuProps>(({
    filters,
    jobId,
    currentFilterId,
    savedInFilters,
    onSaveToFilter,
    onRemoveFromFilter,
    onBack,
    onClose,
}, ref) => {
    return (
        <div
            ref={ref as any}
            className="absolute top-full right-0 mt-1 bg-white shadow-lg border border-gray-200 rounded-lg z-50 min-w-[200px] py-1.5 animate-in fade-in slide-in-from-top-2 duration-150"
            role="menu"
        >
            <div className="px-3 py-2 border-b border-gray-100">
                <button
                    type="button"
                    onClick={onBack}
                    className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                    Back
                </button>
            </div>
            
            <div className="py-1">
                <div className="px-3 py-1.5 text-xs font-medium text-gray-500 uppercase tracking-wide">
                    Save to Filter
                </div>
                
                {filters.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-gray-500">
                        No filters available. Create a filter first.
                    </div>
                ) : (
                    filters.map(({ filter, isSaved }) => (
                        <button
                            key={filter.id}
                            type="button"
                            onClick={() => {
                                console.log('[FilterSubmenu] Clicked filter:', { filterId: filter.id, filterName: filter.name, jobId, isSaved })
                                isSaved ? onRemoveFromFilter(filter.id) : onSaveToFilter(filter.id)
                            }}
                            className="w-full text-left px-3 py-2 text-sm flex items-center justify-between hover:bg-gray-50 transition-colors"
                            role="menuitem"
                        >
                            <div className="flex items-center gap-2 min-w-0">
                                <span className={`w-2 h-2 rounded-full shrink-0 ${filter.status === 'Active' ? 'bg-green-500' : filter.status === 'Paused' ? 'bg-yellow-500' : 'bg-gray-400'}`} />
                                <span className="truncate">{filter.name}</span>
                            </div>
                            {isSaved && (
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 shrink-0">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            )}
                        </button>
                    ))
                )}
            </div>
        </div>
    )
})

FilterSubmenu.displayName = 'FilterSubmenu'

export default ActionsDropdownInvoker