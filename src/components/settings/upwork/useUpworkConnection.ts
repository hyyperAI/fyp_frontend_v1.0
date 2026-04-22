import { useState } from 'react'
import {
    type UpworkConnection,
    type WorkspaceAccess,
    initialConnection,
    mockConnectedConnection,
} from './data.ts'

// This hook is the single read/write entry point to the "database".
// Every component gets its data + actions from here, so replacing the
// mock with real API calls later is a one-file change.
export function useUpworkConnection() {
    const [connection, setConnection] = useState<UpworkConnection>(initialConnection);
    const [isSyncing, setIsSyncing] = useState(false);

    // Simulates: POST /api/upwork/connect + GET /api/upwork/profile
    const connect = () => {
        setIsSyncing(true);
        // Simulate network + sync delay
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                setConnection(mockConnectedConnection);
                setIsSyncing(false);
                resolve();
            }, 800);
        });
    };

    // Simulates: POST /api/upwork/resync
    const resync = () => {
        if (!connection.profile) return;
        setIsSyncing(true);
        setTimeout(() => {
            setConnection({
                ...connection,
                profile: connection.profile
                    ? { ...connection.profile, lastSyncedAt: 'just now' }
                    : null,
            });
            setIsSyncing(false);
        }, 600);
    };

    // Simulates: DELETE /api/upwork/connection
    const disconnect = () => {
        setConnection(initialConnection);
    };

    // Simulates: PATCH /api/upwork/synced/:id { workspaceAccess }
    const updateWorkspaceAccess = (freelancerId: string, access: WorkspaceAccess) => {
        setConnection((prev) => ({
            ...prev,
            syncedFreelancers: prev.syncedFreelancers.map((f) =>
                f.id === freelancerId ? { ...f, workspaceAccess: access } : f
            ),
        }));
    };

    // Simulates: DELETE /api/upwork/synced/:id
    const removeFreelancer = (freelancerId: string) => {
        setConnection((prev) => ({
            ...prev,
            syncedFreelancers: prev.syncedFreelancers.filter((f) => f.id !== freelancerId),
        }));
    };

    return {
        connection,
        isSyncing,
        connect,
        resync,
        disconnect,
        updateWorkspaceAccess,
        removeFreelancer,
    };
}
