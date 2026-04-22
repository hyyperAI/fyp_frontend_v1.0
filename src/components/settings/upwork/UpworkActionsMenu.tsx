import React, { useRef, useState, useEffect } from 'react'
import { OutsidePointerdownHandler } from '../../../base_components/OutsidePointerdownHandler.tsx'

interface UpworkActionsMenuProps {
    onManageInExtension?: () => void;
    onDelete?: () => void;
    deleteLabel?: string;
}

// Reusable "..." (vertical dots) action menu used across the Upwork
// section (profile card + synced rows). Keeping it in one file means any
// new action (rename, duplicate, archive…) is added once.
function UpworkActionsMenu({
    onManageInExtension,
    onDelete,
    deleteLabel = 'Delete Connection',
}: UpworkActionsMenuProps) {
    const [open, setOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Close on Escape so keyboard users aren't trapped.
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    const close = () => setOpen(false);

    return (
        <OutsidePointerdownHandler onClickOutside={close}>
            <div ref={wrapperRef} className="relative">
                <button
                    onClick={() => setOpen((v) => !v)}
                    className={`p-2 rounded transition-colors ${
                        open
                            ? 'text-gray-700 bg-gray-100'
                            : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                    }`}
                    aria-label="More actions"
                    aria-haspopup="menu"
                    aria-expanded={open}
                >
                    <MoreVerticalIcon />
                </button>

                {open && (
                    <div
                        role="menu"
                        className="absolute right-0 top-full mt-1 z-20 min-w-[200px] bg-white border border-gray-200 rounded-lg shadow-lg py-1"
                    >
                        {onManageInExtension && (
                            <MenuItem
                                icon={<SettingsIcon />}
                                label="Manage in Extension"
                                onClick={() => {
                                    onManageInExtension();
                                    close();
                                }}
                            />
                        )}
                        {onDelete && (
                            <MenuItem
                                icon={<TrashIcon />}
                                label={deleteLabel}
                                danger
                                onClick={() => {
                                    onDelete();
                                    close();
                                }}
                            />
                        )}
                    </div>
                )}
            </div>
        </OutsidePointerdownHandler>
    );
}

function MenuItem({
    icon,
    label,
    onClick,
    danger = false,
}: {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    danger?: boolean;
}) {
    return (
        <button
            role="menuitem"
            onClick={onClick}
            className={`w-full flex items-center gap-2.5 px-3 py-2 text-sm text-left transition-colors ${
                danger
                    ? 'text-red-600 hover:bg-red-50'
                    : 'text-gray-700 hover:bg-gray-50'
            }`}
        >
            <span className={danger ? 'text-red-500' : 'text-gray-500'}>{icon}</span>
            <span className="font-medium">{label}</span>
        </button>
    );
}

function MoreVerticalIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
        </svg>
    );
}

function SettingsIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    );
}

function TrashIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
        </svg>
    );
}

export default UpworkActionsMenu
