import React from 'react'
import type { SettingsSection } from './types.ts'
import {
    UserIcon,
    LockIcon,
    UpworkIcon,
} from './icons.tsx'

const BRAND_COLOR = '#155DFC';

interface NavItem {
    id: SettingsSection;
    label: string;
    icon: React.ReactNode;
}

interface NavGroup {
    title: string;
    items: NavItem[];
}

const navGroups: NavGroup[] = [
    {
        title: 'Account Settings',
        items: [
            { id: 'my-profile', label: 'My Profile', icon: <UserIcon /> },
            { id: 'security', label: 'Security', icon: <LockIcon /> },
            { id: 'upwork-profiles', label: 'Upwork Profiles', icon: <UpworkIcon /> },
        ],
    },
];

interface SettingsNavigationProps {
    activeSection: SettingsSection;
    onSectionChange: (section: SettingsSection) => void;
}

function SettingsNavigation({ activeSection, onSectionChange }: SettingsNavigationProps) {
    return (
        <aside className="w-60 shrink-0 py-6 px-4">
            {navGroups.map((group, groupIndex) => (
                <div key={group.title} className={groupIndex > 0 ? 'mt-6' : ''}>
                    <div className="text-xs font-medium text-gray-500 px-3 mb-2 italic">
                        {group.title}
                    </div>
                    <nav className="flex flex-col gap-0.5">
                        {group.items.map((item) => {
                            const isActive = activeSection === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => onSectionChange(item.id)}
                                    className={`flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors text-left ${
                                        isActive ? 'font-medium' : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                                    style={{
                                        color: isActive ? BRAND_COLOR : undefined,
                                    }}
                                >
                                    <span style={{ color: isActive ? BRAND_COLOR : '#6B7280' }}>
                                        {item.icon}
                                    </span>
                                    {item.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>
            ))}
        </aside>
    );
}

export default SettingsNavigation
