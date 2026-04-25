import React from 'react'
import type { UpworkProfile } from './data.ts'
import Avatar from './Avatar.tsx'
import UpworkActionsMenu from './UpworkActionsMenu.tsx'

interface UpworkProfileCardProps {
    profile: UpworkProfile;
    onResync: () => void;
    onManageInExtension?: () => void;
    onDelete?: () => void;
    isSyncing?: boolean;
}

// Top card: the connected Upwork account (name, id, last sync + Resync action).
// Purely presentational – receives all data + callbacks via props.
function UpworkProfileCard({
    profile,
    onResync,
    onManageInExtension,
    onDelete,
    isSyncing,
}: UpworkProfileCardProps) {
    return (
        <div className="border border-gray-200 rounded-lg bg-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Avatar name={profile.name} color={profile.avatarColor} size={48} />
                <div>
                    <a
                        href={profile.upworkProfileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-900 hover:underline"
                    >
                        {profile.name}
                        <ExternalLinkIcon />
                    </a>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                        <span>Upwork ID:</span>
                        <code className="px-1.5 py-0.5 bg-gray-100 rounded font-mono text-[11px]">
                            {profile.upworkId}
                        </code>
                        <span className="text-gray-300">•</span>
                        <span>Last sync: {profile.lastSyncedAt}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={onResync}
                    disabled={isSyncing}
                    className="inline-flex items-center gap-1.5 px-3 h-9 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                    <RefreshIcon spinning={isSyncing} />
                    {isSyncing ? 'Syncing…' : 'Resync'}
                </button>

                <UpworkActionsMenu
                    onManageInExtension={onManageInExtension}
                    onDelete={onDelete}
                    deleteLabel="Delete Connection"
                />
            </div>
        </div>
    );
}

function ExternalLinkIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
        </svg>
    );
}

function RefreshIcon({ spinning }: { spinning?: boolean }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={spinning ? 'animate-spin' : ''}
        >
            <polyline points="23 4 23 10 17 10" />
            <polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    );
}

export default UpworkProfileCard
