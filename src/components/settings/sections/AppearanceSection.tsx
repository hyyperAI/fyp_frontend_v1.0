import React, { useState } from 'react'
import SettingRow from '../SettingRow.tsx'

function AppearanceSection() {
    const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
    const [compactMode, setCompactMode] = useState(false);

    return (
        <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Appearance</h3>
            <p className="text-sm text-gray-500 mb-6">Customize how the interface looks</p>

            <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">Theme</label>
                <div className="grid grid-cols-3 gap-3 max-w-lg">
                    {(['light', 'dark', 'system'] as const).map((t) => (
                        <button
                            key={t}
                            onClick={() => setTheme(t)}
                            className={`px-3 py-3 text-sm font-medium rounded-md border capitalize transition-colors ${
                                theme === t
                                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                                    : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <SettingRow
                title="Compact mode"
                description="Reduce padding and spacing throughout the app"
                enabled={compactMode}
                onChange={setCompactMode}
            />
        </div>
    );
}

export default AppearanceSection
