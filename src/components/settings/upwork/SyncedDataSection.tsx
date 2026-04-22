import React from 'react'
import SyncedProfileRow from './SyncedProfileRow.tsx'
import type { SyncedFreelancer, WorkspaceAccess } from './data.ts'

const BRAND_COLOR = '#155DFC';

interface SyncedDataSectionProps {
    freelancers: SyncedFreelancer[];
    onWorkspaceAccessChange: (id: string, access: WorkspaceAccess) => void;
    onManageInExtension?: (id: string) => void;
    onDeleteFreelancer?: (id: string) => void;
}

// "My Synced Data" block: header + list of rows.
// Accepts the list via props so the parent owns state.
function SyncedDataSection({
    freelancers,
    onWorkspaceAccessChange,
    onManageInExtension,
    onDeleteFreelancer,
}: SyncedDataSectionProps) {
    return (
        <></>
    );
}

export default SyncedDataSection
