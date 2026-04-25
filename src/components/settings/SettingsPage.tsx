import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import type { SettingsSection } from './types.ts'
import SettingsNavigation from './SettingsNavigation.tsx'
import MyProfileSection from './sections/MyProfileSection.tsx'
import SecuritySection from './sections/SecuritySection.tsx'
import UpworkProfilesSection from './sections/UpworkProfilesSection.tsx'
import PlaceholderSection from './sections/PlaceholderSection.tsx'

const sectionMeta: Record<SettingsSection, { title: string; description: string }> = {
    'my-profile': { title: 'My Profile', description: 'You can manage your account here' },
    'security': { title: 'Security', description: 'Keep your account safe' },
    'upwork-profiles': { title: 'Upwork Profiles', description: 'Connect and manage your Upwork profiles' },
};

const VALID_SECTIONS: SettingsSection[] = ['my-profile', 'security', 'upwork-profiles'];

function SettingsPage() {
    const location = useLocation();
    // Let other pages (e.g. the New Proposal Template editor) deep-link
    // straight into a specific tab via ?tab=upwork-profiles.
    const params = new URLSearchParams(location.search);
    const requestedTab = params.get('tab') as SettingsSection | null;
    const initialSection: SettingsSection =
        requestedTab && VALID_SECTIONS.includes(requestedTab) ? requestedTab : 'my-profile';
    const [activeSection, setActiveSection] = useState<SettingsSection>(initialSection);

    const renderSection = () => {
        if (activeSection === 'my-profile') {
            return <MyProfileSection />;
        }
        if (activeSection === 'security') {
            return <SecuritySection />;
        }
        if (activeSection === 'upwork-profiles') {
            return <UpworkProfilesSection />;
        }
        const meta = sectionMeta[activeSection];
        return <PlaceholderSection title={meta.title} description={meta.description} />;
    };

    return (
        <main className="flex-1 bg-gray-50">
            <div className="flex min-h-[calc(100vh-3rem)]">
                {/* Sidebar Navigation */}
                <SettingsNavigation
                    activeSection={activeSection}
                    onSectionChange={setActiveSection}
                />

                {/* Main Content */}
                <div className="flex-1 bg-white px-10 py-8">
                    {renderSection()}
                </div>
            </div>
        </main>
    );
}

export default SettingsPage
