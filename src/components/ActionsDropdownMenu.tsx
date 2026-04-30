import React, { useState } from 'react'
import type { JobStatus } from './JobStatusStore.tsx'
import type { SavedFilter } from './FilterStore.tsx'

const BookmarkIcon = ({ filled = false }: { filled?: boolean }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={filled ? '#F59E0B' : 'none'}
        stroke={filled ? '#F59E0B' : 'currentColor'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="shrink-0"
    >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
    </svg>
)

const EyeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
)

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M21.801 10A10 10 0 1 1 17 3.335"></path>
        <path d="m9 11 3 3L22 4"></path>
    </svg>
)

const ReplyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <polyline points="9 17 4 12 9 7"></polyline>
        <path d="M20 18v-2a4 4 0 0 0-4-4H4"></path>
    </svg>
)

const UserCheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <path d="M2 21a8 8 0 0 1 13.292-6"></path>
        <circle cx="10" cy="8" r="5"></circle>
        <path d="m16 19 2 2 4-4"></path>
    </svg>
)

const FilterIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
    </svg>
)

const ChevronRightIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
        <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
)

interface MenuItemProps {
    icon: React.ReactNode
    label: string
    onClick?: () => void
    isActive?: boolean
    hasSubmenu?: boolean
}

function MenuItem({ icon, label, onClick, isActive = false, hasSubmenu = false }: MenuItemProps) {
    const [isPressed, setIsPressed] = useState(false)

    const base = 'w-full flex items-center justify-between gap-2.5 px-3 py-2 text-sm rounded-md transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 active:scale-[0.98]';
    const tone = isActive
        ? 'bg-blue-50 text-blue-700 font-medium hover:bg-blue-100 focus:bg-blue-100 active:bg-blue-100'
        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 active:bg-gray-200';

    return (
        <button
            type="button"
            className={`${base} ${tone} ${isPressed ? (isActive ? 'bg-blue-100' : 'bg-gray-200') + ' scale-[0.98]' : ''}`}
            onClick={onClick}
            onMouseDown={() => setIsPressed(true)}
            onMouseUp={() => setIsPressed(false)}
            onMouseLeave={() => setIsPressed(false)}
            role="menuitem"
            aria-checked={isActive}
        >
            <span className="flex items-center gap-2.5 min-w-0">
                <span className={`${isActive ? 'text-blue-600' : 'text-gray-500'} transition-colors`}>
                    {icon}
                </span>
                <span className="whitespace-nowrap">{label}</span>
            </span>
            {isActive && (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-blue-600">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            )}
            {hasSubmenu && <ChevronRightIcon />}
        </button>
    )
}

interface ActionsDropdownMenuProps {
    isOpen: boolean
    onClose: () => void
    onAction?: (action: string) => void
    activeStatus?: JobStatus
    isSaved?: boolean
    savedInFilters?: { filter: SavedFilter; isSaved: boolean }[]
    hasCurrentFilter?: boolean
    isSavedInCurrentFilter?: boolean
    onOpenFilterSubmenu?: () => void
}

function ActionsDropdownMenu({ 
    isOpen, 
    onClose, 
    onAction, 
    activeStatus = null, 
    isSaved = false,
    savedInFilters = [],
    hasCurrentFilter = false,
    isSavedInCurrentFilter = false,
    onOpenFilterSubmenu 
}: ActionsDropdownMenuProps) {
    const handleAction = (action: string) => {
        if (onAction) {
            onAction(action)
        }
        if (!action.includes('submenu')) {
            onClose()
        }
    }

    if (!isOpen) return null

    const savedInAnyFilter = savedInFilters.some(s => s.isSaved)
    const savedCount = savedInFilters.filter(s => s.isSaved).length

    return (
        <div
            className="absolute top-full right-0 mt-1 bg-white shadow-lg border border-gray-200 rounded-lg z-50 min-w-[180px] py-1.5 animate-in fade-in slide-in-from-top-2 duration-150"
            role="menu"
            tabIndex={-1}
        >
            <MenuItem
                icon={<FilterIcon />}
                label={hasCurrentFilter ? (isSavedInCurrentFilter ? 'Saved to current filter' : 'Save to current filter') : 'Save to filter'}
                onClick={() => handleAction('save-submenu')}
                isActive={isSavedInCurrentFilter}
            />
            
            {savedCount > 0 && (
                <div className="px-3 py-1.5 text-xs text-gray-500 border-t border-gray-100 mt-1 pt-2">
                    Saved in {savedCount} filter{savedCount > 1 ? 's' : ''}
                </div>
            )}
            
            <div className="border-t border-gray-100 my-1.5"></div>
            
            <MenuItem
                icon={<EyeIcon />}
                label="Mark as viewed"
                onClick={() => handleAction('viewed')}
                isActive={activeStatus === 'viewed'}
            />
            <MenuItem
                icon={<CheckCircleIcon />}
                label="Mark as applied"
                onClick={() => handleAction('applied')}
                isActive={activeStatus === 'applied'}
            />
            <MenuItem
                icon={<ReplyIcon />}
                label="Mark as replied"
                onClick={() => handleAction('replied')}
                isActive={activeStatus === 'replied'}
            />
            <MenuItem
                icon={<UserCheckIcon />}
                label="Mark as hired"
                onClick={() => handleAction('hired')}
                isActive={activeStatus === 'hired'}
            />
        </div>
    )
}

export default ActionsDropdownMenu