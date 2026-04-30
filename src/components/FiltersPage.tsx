import React, { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import FilterActionsDropdown from './FilterActionsDropdown.tsx'
import AddFilterModal from './AddFilterModal.tsx'
import FilterSettingsModal from './FilterSettingsModal.tsx'
import { useFilterStore } from './FilterStore.tsx'
import { useNotificationStore } from './NotificationStore.tsx'

// Icons
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"/>
        <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
)

const BookmarkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
)

const RefreshIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 4 23 10 17 10"></polyline>
        <polyline points="1 20 1 14 7 14"></polyline>
        <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
    </svg>
)

const AlertIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="8" x2="12" y2="12"></line>
        <line x1="12" y1="16" x2="12.01" y2="16"></line>
    </svg>
)

// ---------------------------------------------------------------------------
// NotificationPill — shows how many saved notifications reference this filter.
// On hover it opens a tooltip listing the names of every notification using
// this filter, mirroring the FilterPill pattern on the Notifications page.
// ---------------------------------------------------------------------------

interface NotificationPillProps {
    names: string[]
}

function NotificationPill({ names }: NotificationPillProps) {
    const [hovered, setHovered] = useState(false)
    const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)
    const pillRef = useRef<HTMLSpanElement>(null)
    const count = names.length

    const openTooltip = () => {
        if (count === 0) return
        const rect = pillRef.current?.getBoundingClientRect()
        if (!rect) return
        setCoords({ top: rect.bottom + 6, left: rect.left })
        setHovered(true)
    }

    useEffect(() => {
        if (!hovered) return
        const close = () => setHovered(false)
        window.addEventListener('scroll', close, true)
        window.addEventListener('resize', close)
        return () => {
            window.removeEventListener('scroll', close, true)
            window.removeEventListener('resize', close)
        }
    }, [hovered])

    return (
        <div
            className="relative inline-block"
            onMouseEnter={openTooltip}
            onMouseLeave={() => setHovered(false)}
        >
            <span
                ref={pillRef}
                className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${
                    count > 0
                        ? 'text-blue-700 bg-blue-50 border-blue-100 cursor-default'
                        : 'text-gray-500 bg-gray-50 border-gray-200'
                }`}
            >
                {count} {count === 1 ? 'notification' : 'notifications'}
            </span>
            {hovered && count > 0 && coords &&
                createPortal(
                    <div
                        style={{
                            position: 'fixed',
                            top: coords.top,
                            left: coords.left,
                            zIndex: 50,
                            minWidth: 160,
                        }}
                        className="bg-white text-gray-900 border border-gray-200 rounded-lg shadow-md py-2.5 px-3.5"
                        role="tooltip"
                    >
                        {/* Pointer arrow */}
                        <div
                            style={{
                                position: 'absolute',
                                top: -5,
                                left: 14,
                                width: 10,
                                height: 10,
                                background: '#fff',
                                borderLeft: '1px solid #e5e7eb',
                                borderTop: '1px solid #e5e7eb',
                                transform: 'rotate(45deg)',
                            }}
                        />
                        <div className="text-sm font-semibold text-gray-900 mb-1">
                            Used in:
                        </div>
                        <ul
                            className="space-y-0.5"
                            style={{
                                listStyleType: 'disc',
                                paddingLeft: 18,
                                margin: 0,
                            }}
                        >
                            {names.map((name) => (
                                <li
                                    key={name}
                                    className="text-sm text-gray-700 whitespace-nowrap"
                                >
                                    {name}
                                </li>
                            ))}
                        </ul>
                    </div>,
                    document.body
                )}
        </div>
    )
}

function FiltersPage() {
    const { filters, filtersLoading, filtersError, fetchFilters, startNewFilter, createFilter, deleteFilter, renameFilter, setCurrentFilterId } = useFilterStore();
    const { notifications } = useNotificationStore();
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [settingsModal, setSettingsModal] = useState<{ filterId: string; filterName: string } | null>(null);

    const openSettings = (filterId: string, filterName: string) => {
        setSettingsModal({ filterId, filterName });
    };

    // For each filter id, collect the names of the saved notifications that
    // reference it. The Notifications column below reads from this map so
    // users can see at a glance which notifications depend on each filter.
    const notificationNamesByFilterId = useMemo(() => {
        const byFilter: Record<string, string[]> = {};
        for (const notif of notifications) {
            for (const filterId of notif.enabledFilterIds) {
                if (!byFilter[filterId]) byFilter[filterId] = [];
                byFilter[filterId].push(notif.name);
            }
        }
        return byFilter;
    }, [notifications]);
    const [renamingId, setRenamingId] = useState<string | null>(null);
    const [renameDraft, setRenameDraft] = useState('');
    const renameInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (renamingId && renameInputRef.current) {
            renameInputRef.current.focus();
            renameInputRef.current.select();
        }
    }, [renamingId]);

    const startRename = (id: string) => {
        const target = filters.find((f) => f.id === id);
        if (!target) return;
        setRenameDraft(target.name);
        setRenamingId(id);
    };

    const commitRename = () => {
        if (renamingId) {
            renameFilter(renamingId, renameDraft);
        }
        setRenamingId(null);
        setRenameDraft('');
    };

    const cancelRename = () => {
        setRenamingId(null);
        setRenameDraft('');
    };

    const goToEditor = async () => {
        try {
            const newFilter = await createFilter('New Filter');
            setCurrentFilterId(newFilter.id);
            navigate(`/dashboard/filter/${newFilter.id}`);
        } catch (error) {
            console.error('Failed to create filter:', error);
            startNewFilter();
            navigate('/dashboard/filter/new');
        }
    };

    const handleAddFilter = (_filterData: { name: string; sortOrder: number; tags: string[]; teamVisibility: string }) => {
        // Start a fresh draft filter and navigate into the editor.
        // The real filter entry will be created the moment a first keyword is typed.
        goToEditor();
    };

    return (
        <main className="flex-1 bg-white">
            <div className="px-8 py-6">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <h2 className="text-xl font-semibold text-gray-900">Job Filters</h2>
                        {filtersLoading && (
                            <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                <span>Loading...</span>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Refresh Button */}
                        <button
                            onClick={() => fetchFilters()}
                            disabled={filtersLoading}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <RefreshIcon />
                            Refresh
                        </button>

                        {/* Create Filter Button */}
                        <button
                            onClick={goToEditor}
                            disabled={filtersLoading}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-blue-600 bg-white border border-blue-500 rounded-md hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <PlusIcon />
                            Create filter
                        </button>

                        {/* Saved Projects Button */}
                        <button
                            onClick={() => navigate('/filters/saved')}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                        >
                            <BookmarkIcon />
                            Saved projects
                        </button>
                    </div>
                </div>

                {/* Error Banner */}
                {filtersError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                        <div className="text-red-500 flex-shrink-0 mt-0.5">
                            <AlertIcon />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-sm font-medium text-red-800">Failed to load filters</h4>
                            <p className="text-sm text-red-600 mt-0.5">{filtersError}</p>
                        </div>
                        <button
                            onClick={() => fetchFilters()}
                            className="flex-shrink-0 px-3 py-1.5 text-sm font-medium text-red-700 bg-white border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* Table Container - hidden when no filters exist so empty state takes focus */}
                {!filtersLoading && !filtersError && filters.length > 0 && (
                <div className="border border-gray-200 rounded-lg overflow-visible">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200 bg-white">
                                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-900" style={{ width: '50%' }}>Name</th>
                                <th className="text-center px-6 py-4 text-sm font-semibold text-gray-900" style={{ width: '15%' }}>Notifications</th>
                                <th className="text-center px-6 py-4 text-sm font-semibold text-gray-900" style={{ width: '10%' }}>Status</th>
                                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-900" style={{ width: '25%' }}></th>
                            </tr>
                        </thead>
                        <tbody>
                            {filters.map((filter, index) => (
                                <tr
                                    key={filter.id}
                                    className={`bg-white hover:bg-gray-50/50 transition-colors ${
                                        index < filters.length - 1 ? 'border-b border-gray-200' : ''
                                    }`}
                                >
                                    {/* Name */}
                                    <td className="px-6 py-5">
                                        {renamingId === filter.id ? (
                                            <input
                                                ref={renameInputRef}
                                                type="text"
                                                value={renameDraft}
                                                onChange={(e) => setRenameDraft(e.target.value)}
                                                onBlur={commitRename}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') {
                                                        e.preventDefault();
                                                        commitRename();
                                                    } else if (e.key === 'Escape') {
                                                        e.preventDefault();
                                                        cancelRename();
                                                    }
                                                }}
                                                className="text-sm font-medium text-gray-900 bg-white border border-blue-400 rounded px-2 py-1 w-full max-w-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        ) : (
                                            <span
                                                className="text-sm font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                                                onClick={() => {
                                                    setCurrentFilterId(filter.id);
                                                    navigate(`/dashboard/filter/${filter.id}`);
                                                }}
                                            >
                                                {filter.name}
                                            </span>
                                        )}
                                    </td>

                                    {/* Notifications */}
                                    <td className="px-6 py-5 text-center">
                                        <NotificationPill
                                            names={notificationNamesByFilterId[filter.id] ?? []}
                                        />
                                    </td>

                                    {/* Status */}
                                    <td className="px-6 py-5 text-center">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                                            filter.status === 'Active'
                                                ? 'text-green-700 bg-green-50'
                                                : filter.status === 'Paused'
                                                ? 'text-yellow-700 bg-yellow-50'
                                                : 'text-gray-700 bg-gray-50'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${
                                                filter.status === 'Active'
                                                    ? 'bg-green-500'
                                                    : filter.status === 'Paused'
                                                    ? 'bg-yellow-500'
                                                    : 'bg-gray-500'
                                            }`}></span>
                                            {filter.status}
                                        </span>
                                    </td>

                                    {/* Actions */}
                                    <td className="px-6 py-5">
                                        <div className="flex items-center justify-end gap-2">
                                            {/* View Jobs Button */}
                                            <button
                                                className="px-3 py-1.5 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                                                onClick={() => {
                                                    setCurrentFilterId(filter.id);
                                                    navigate(`/dashboard/filter/${filter.id}`);
                                                }}
                                            >
                                                View jobs
                                            </button>

                                            {/* More Options Dropdown */}
                                            <FilterActionsDropdown
                                                filterId={filter.id}
                                                onRename={(id) => startRename(id)}
                                                onSettings={(id) => openSettings(id, filter.name)}
                                                onDuplicate={(id) => console.log('Duplicate filter:', id)}
                                                onDelete={(id) => deleteFilter(id)}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                )}

                {/* Empty State - shown when no filters exist and not loading */}
                {!filtersLoading && !filtersError && filters.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 px-6 text-center border border-gray-200 rounded-lg bg-white">
                        <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mb-5 text-blue-600">
                            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                            </svg>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Your visual rules</h3>
                        <p className="text-sm text-gray-500 mb-6 max-w-md leading-relaxed">
                            Set up filters by keywords, budget, scale or client rating. We keep the irrelevant jobs out so you can spend connects only where it counts.
                        </p>
                        <button
                            onClick={goToEditor}
                            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <PlusIcon />
                            Create filter
                        </button>
                    </div>
                )}
            </div>

            {/* Add Filter Modal */}
            <AddFilterModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddFilter}
            />

            {/* Filter Settings Modal */}
            <FilterSettingsModal
                isOpen={!!settingsModal}
                onClose={() => setSettingsModal(null)}
                filterId={settingsModal?.filterId ?? ''}
                filterName={settingsModal?.filterName ?? ''}
            />
        </main>
    );
}

export default FiltersPage
