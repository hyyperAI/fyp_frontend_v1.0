import React, { useState } from 'react'
import { useUpworkStore } from '../../UpworkStore.tsx'
import UpworkEmptyState from '../upwork/UpworkEmptyState.tsx'
import UpworkConnectModal from '../upwork/UpworkConnectModal.tsx'
import UpworkProfileCard from '../upwork/UpworkProfileCard.tsx'
import SyncedDataSection from '../upwork/SyncedDataSection.tsx'

const BRAND_COLOR = '#155DFC';

// Orchestrator for the Upwork Profiles settings tab.
// Decides between the empty state and the connected view, and owns the
// connect-flow modal. Zero UI logic lives here – this file is thin on
// purpose so behavioural changes stay isolated in the child components.
function UpworkProfilesSection() {
    const {
        connection,
        isSyncing,
        connect,
        resync,
        disconnect,
        updateWorkspaceAccess,
        removeFreelancer,
    } = useUpworkStore();

    const [modalOpen, setModalOpen] = useState(false);
    const [uploadedBadgeVisible, setUploadedBadgeVisible] = useState(false);

    const openConnectModal = () => setModalOpen(true);
    const closeConnectModal = () => setModalOpen(false);

    const handleConnectComplete = async () => {
        await connect();
        setUploadedBadgeVisible(true);
    };

    // "Manage in Extension" is a placeholder stub – keep a single hook
    // so we can route it to the real extension bridge later in one place.
    const handleManageInExtension = () => {
        // In production: postMessage to the browser extension host.
    };

    const handleDisconnect = () => {
        disconnect();
        setUploadedBadgeVisible(false);
    };

    return (
        <div className="w-full">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold text-gray-900">Upwork Profiles</h2>
                    {uploadedBadgeVisible && connection.connected && (
                        <span
                            className="px-2.5 py-0.5 text-xs font-semibold rounded-full"
                            style={{ color: BRAND_COLOR, backgroundColor: `${BRAND_COLOR}15` }}
                        >
                            Upwork Profile Uploaded
                        </span>
                    )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                    Manage your synced Upwork connections and control their visibility to your team.
                </p>
            </div>

            <div className="border-t border-gray-200 pt-6">
                {!connection.connected ? (
                    <UpworkEmptyState onConnect={openConnectModal} />
                ) : (
                    <>
                        <h3 className="text-base font-bold text-gray-900 mb-3">Upwork Profiles</h3>
                        {connection.profile && (
                            <UpworkProfileCard
                                profile={connection.profile}
                                onResync={resync}
                                onManageInExtension={handleManageInExtension}
                                onDelete={handleDisconnect}
                                isSyncing={isSyncing}
                            />
                        )}

                        <SyncedDataSection
                            freelancers={connection.syncedFreelancers}
                            onWorkspaceAccessChange={updateWorkspaceAccess}
                            onManageInExtension={handleManageInExtension}
                            onDeleteFreelancer={removeFreelancer}
                        />
                    </>
                )}
            </div>

            {modalOpen && (
                <UpworkConnectModal
                    onComplete={handleConnectComplete}
                    onClose={closeConnectModal}
                />
            )}
        </div>
    );
}

export default UpworkProfilesSection
