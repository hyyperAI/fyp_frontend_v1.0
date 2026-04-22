import React from 'react'
import Avatar from './Avatar.tsx'
import UpworkActionsMenu from './UpworkActionsMenu.tsx'
import { type SyncedFreelancer, type WorkspaceAccess, workspaceAccessOptions } from './data.ts'

interface SyncedProfileRowProps {
    freelancer: SyncedFreelancer;
    onWorkspaceAccessChange: (access: WorkspaceAccess) => void;
    onManageInExtension?: () => void;
    onDelete?: () => void;
}

// One row inside "My Synced Data".
// Pure + data-driven: all state lives in the parent/hook.
function SyncedProfileRow({
    freelancer,
    onWorkspaceAccessChange,
    onManageInExtension,
    onDelete,
}: SyncedProfileRowProps) {
    return (
        <div className="border border-gray-200 rounded-lg bg-white px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <Avatar name={freelancer.name} color={freelancer.avatarColor} size={44} />
                <div>
                    <div className="text-sm font-semibold text-gray-900">{freelancer.name}</div>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                        <span className="font-semibold text-gray-700">{freelancer.role}</span>
                        <span className="text-gray-300">•</span>
                        <span>Last sync: {freelancer.lastSyncedAt}</span>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <div className="flex flex-col items-end">
                    <label className="text-xs text-gray-500 mb-1">Workspace Access</label>
                    <WorkspaceAccessSelect
                        value={freelancer.workspaceAccess}
                        onChange={onWorkspaceAccessChange}
                    />
                </div>

                <UpworkActionsMenu
                    onManageInExtension={onManageInExtension}
                    onDelete={onDelete}
                    deleteLabel="Delete Connection"
                />
            </div>
        </div>
    );
}

function WorkspaceAccessSelect({
    value,
    onChange,
}: {
    value: WorkspaceAccess;
    onChange: (value: WorkspaceAccess) => void;
}) {
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value as WorkspaceAccess)}
                className="h-9 pl-3 pr-8 text-sm text-gray-900 bg-white border border-gray-300 rounded-md appearance-none cursor-pointer hover:border-gray-400 focus:outline-none"
            >
                {workspaceAccessOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-gray-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9" />
                </svg>
            </div>
        </div>
    );
}

export default SyncedProfileRow
