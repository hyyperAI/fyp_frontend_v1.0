import React from 'react'
import { LinkIcon } from '../icons.tsx'

interface IntegrationRowProps {
    name: string;
    description: string;
    connected: boolean;
}

function IntegrationRow({ name, description, connected }: IntegrationRowProps) {
    return (
        <div className="flex items-center justify-between px-4 py-3 border border-gray-200 rounded-md">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
                    <LinkIcon />
                </div>
                <div>
                    <div className="text-sm font-medium text-gray-900">{name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{description}</div>
                </div>
            </div>
            {connected ? (
                <button className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                    Disconnect
                </button>
            ) : (
                <button className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">
                    Connect
                </button>
            )}
        </div>
    );
}

function IntegrationsSection() {
    return (
        <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Integrations</h3>
            <p className="text-sm text-gray-500 mb-6">Connect with third-party services</p>

            <div className="space-y-3">
                <IntegrationRow name="Discord" description="Send alerts to a Discord server" connected={true} />
                <IntegrationRow name="Gmail" description="Read and categorize your inbox" connected={true} />
            </div>
        </div>
    );
}

export default IntegrationsSection
