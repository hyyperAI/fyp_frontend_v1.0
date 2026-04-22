// ----- Upwork feature data layer -----
// In production, swap these in-memory helpers for real API calls
// (fetch/axios/tRPC/etc.) - the UI components won't need to change
// because they all read their data via props / the useUpworkConnection hook.

export interface UpworkProfile {
    id: string;
    name: string;
    avatarColor: string; // fallback color when no image
    upworkId: string;
    upworkProfileUrl: string;
    lastSyncedAt: string; // ISO or human string
}

export type SyncedProfileRole = 'Freelancer' | 'Agency';

export type WorkspaceAccess = 'Private (Only me)' | 'Team' | 'Public';

export interface SyncedFreelancer {
    id: string;
    name: string;
    role: SyncedProfileRole;
    avatarColor: string;
    lastSyncedAt: string;
    workspaceAccess: WorkspaceAccess;
}

export interface UpworkConnection {
    connected: boolean;
    profile: UpworkProfile | null;
    syncedFreelancers: SyncedFreelancer[];
}

// Initial state: no connection yet. The hook below loads this as if it came
// from the DB. Once the user completes the connect flow, we flip to the mock
// "connected" payload (mockConnectedConnection) which represents what a
// real backend would return after a successful OAuth + sync cycle.
export const initialConnection: UpworkConnection = {
    connected: false,
    profile: null,
    syncedFreelancers: [],
};

// Mock payload returned by the backend once the sync completes.
// Edit freely – anything here renders through the components.
export const mockConnectedConnection: UpworkConnection = {
    connected: true,
    profile: {
        id: 'p_1',
        name: 'Rehan Sajid',
        avatarColor: '#C8A27A',
        upworkId: '96f4a2d5',
        upworkProfileUrl: 'https://www.upwork.com/freelancers/~96f4a2d5',
        lastSyncedAt: '11 seconds ago',
    },
    syncedFreelancers: [
        {
            id: 's_1',
            name: 'Rehan Sajid',
            role: 'Freelancer',
            avatarColor: '#E8A95B',
            lastSyncedAt: '2 hours ago',
            workspaceAccess: 'Private (Only me)',
        },
    ],
};

export const workspaceAccessOptions: WorkspaceAccess[] = [
    'Private (Only me)',
    'Team',
    'Public',
];
