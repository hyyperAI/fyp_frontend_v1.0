import React from 'react'
import Modal from '../base_components/Modal'

interface FilterSettingsModalProps {
    isOpen: boolean
    onClose: () => void
    filterId: string
    filterName: string
}

const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"></line>
        <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
)

function FilterSettingsModal({ isOpen, onClose, filterId, filterName }: FilterSettingsModalProps) {
    if (!isOpen) return null

    return (
        <Modal onClose={onClose}>
            <div
                className="bg-white rounded-xl shadow-xl w-[480px] max-w-[calc(100vw-32px)]"
                style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">Filter Settings</h2>
                        <p className="text-sm text-gray-500 mt-0.5">{filterName}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors rounded-md hover:bg-gray-100"
                    >
                        <CloseIcon />
                    </button>
                </div>

                <div className="px-6 py-5">
                    <div className="space-y-4">
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Filter ID</h3>
                            <p className="text-xs text-gray-500 font-mono">{filterId}</p>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Settings coming soon</h3>
                            <p className="text-xs text-gray-500">Advanced filter settings like notification frequency, webhook integrations, and custom actions will be available here.</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </Modal>
    )
}

export default FilterSettingsModal