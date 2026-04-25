import React from 'react'
import Toggle from '../Toggle.tsx'

interface SettingRowProps {
    title: string;
    description: string;
    enabled: boolean;
    onChange: (value: boolean) => void;
}

function SettingRow({ title, description, enabled, onChange }: SettingRowProps) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
            <div>
                <div className="text-sm font-medium text-gray-900">{title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{description}</div>
            </div>
            <Toggle enabled={enabled} onChange={onChange} size="sm" />
        </div>
    );
}

export default SettingRow
