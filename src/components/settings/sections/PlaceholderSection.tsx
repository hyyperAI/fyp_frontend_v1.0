import React from 'react'

const BRAND_COLOR = '#155DFC';

interface PlaceholderSectionProps {
    title: string;
    description: string;
}

function PlaceholderSection({ title, description }: PlaceholderSectionProps) {
    return (
        <div className="max-w-3xl">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">{title}</h2>
                <p className="text-sm" style={{ color: BRAND_COLOR }}>{description}</p>
            </div>

            <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-center py-16 text-center border border-dashed border-gray-300 rounded-lg bg-gray-50">
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-1">Coming soon</h3>
                        <p className="text-sm text-gray-500">This section is under construction.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PlaceholderSection
