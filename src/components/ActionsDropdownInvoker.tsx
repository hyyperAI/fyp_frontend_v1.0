import React, { useState, useRef, useEffect } from 'react'
import type { JSX } from 'react/jsx-runtime'

import Horizontal_ellipsis from './icons/Horizontal_ellipsis.tsx'
import ActionsDropdownMenu from './ActionsDropdownMenu.tsx'
import { useJobStatusStore, type JobStatus } from './JobStatusStore.tsx'
import { useSavedProjectStore } from './SavedProjectStore.tsx'

// Status values the dropdown can toggle. Keeping them in one place so the
// menu and the store stay in sync with the expanded-row checkboxes.
const STATUS_ACTIONS: ReadonlyArray<Exclude<JobStatus, null>> = ['viewed', 'applied', 'replied', 'hired'];
const isStatusAction = (action: string): action is Exclude<JobStatus, null> =>
    (STATUS_ACTIONS as readonly string[]).includes(action);


// Component

        function ActionsDropdownInvoker({
            id,
            jobId,
        }: {
            id: string;
            jobId?: string;
        }) {
            // Hook into the shared JobStatusStore so picking "Mark as applied"
            // (etc.) in this menu toggles the same state the checkboxes and
            // collapsed-row badge read from.
            const { getJobStatus, setJobStatus } = useJobStatusStore();
            const { isSaved, toggleSaved } = useSavedProjectStore();
            const activeStatus = jobId ? getJobStatus(jobId) : null;
            const isJobSaved = jobId ? isSaved(jobId) : false;
            const [isOpen, setIsOpen] = useState(false)
            const containerRef = useRef<HTMLDivElement>(null)

            // Close dropdown when clicking outside
            useEffect(() => {
                function handleClickOutside(event: MouseEvent) {
                    if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                        setIsOpen(false)
                    }
                }

                if (isOpen) {
                    document.addEventListener('mousedown', handleClickOutside)
                }

                return () => {
                    document.removeEventListener('mousedown', handleClickOutside)
                }
            }, [isOpen])

            // Close dropdown on Escape key
            useEffect(() => {
                function handleEscape(event: KeyboardEvent) {
                    if (event.key === 'Escape') {
                        setIsOpen(false)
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
            }

            const handleAction = (action: string) => {
                // Mark-as actions flow into the shared store (single-select
                // semantics — setting the same one again clears it). "Save"
                // toggles the saved-projects bookmark so the job shows up on
                // the Saved Projects page.
                if (jobId && isStatusAction(action)) {
                    setJobStatus(jobId, action);
                    return;
                }
                if (jobId && action === 'save') {
                    toggleSaved(jobId);
                    return;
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
                    <ActionsDropdownMenu
                        isOpen={isOpen}
                        onClose={() => setIsOpen(false)}
                        onAction={handleAction}
                        activeStatus={activeStatus}
                        isSaved={isJobSaved}
                    />
                </div>
            );
        }


export default ActionsDropdownInvoker
