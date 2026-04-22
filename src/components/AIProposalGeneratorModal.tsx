import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Modal from '../base_components/Modal';
import Toggle from './Toggle';
import Cross_mark from './icons/Cross_mark';
import { useFilterStore } from './FilterStore';
import { useTemplateStore } from './TemplateStore';

interface AIProposalGeneratorModalProps {
    isOpen: boolean;
    onClose: () => void;
    // Optional context-specific override for the primary button copy.
    // Default is "Save changes" (used by the top-bar Setup flow);
    // the per-job Generate & Apply flow sets this to "Generate & apply".
    primaryActionLabel?: string;
}

// Chevron icon for the dropdown
const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
);

// Information icon for the disabled empty state
const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <line x1="12" y1="16" x2="12" y2="12"></line>
        <line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
);

// Plus icon for "Create new template"
const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"></line>
        <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
);

function AIProposalGeneratorModal({ isOpen, onClose, primaryActionLabel = 'Save changes' }: AIProposalGeneratorModalProps) {
    const navigate = useNavigate();
    const {
        proposalEnabled: enabled,
        proposalTemplate: selectedTemplate,
        setProposalEnabled: setEnabled,
        setProposalTemplate: setSelectedTemplate,
    } = useFilterStore();
    // Pull the master list of proposal templates the user created in the
    // Proposal Generator. Previously this modal rendered a hardcoded empty
    // state and ignored saved templates, so users couldn't pick one here.
    const { templates } = useTemplateStore();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Reset dropdown state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setIsDropdownOpen(false);
        }
    }, [isOpen]);

    // Close dropdown on outside click
    useEffect(() => {
        if (!isDropdownOpen) return;
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isDropdownOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        // Persist the current enabled/template state (no-op for the prototype)
        onClose();
    };

    return (
        <Modal onClose={onClose}>
            <div
                className="bg-white rounded-xl shadow-xl"
                style={{
                    width: '800px',
                    maxWidth: 'calc(100vw - 32px)',
                    alignSelf: 'flex-start',
                    marginTop: '40px',
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="flex items-start justify-between px-6 pt-5 pb-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Proposal Generator
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">
                            Auto-generate personalized proposals for jobs in this filter.
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 -mt-1 -mr-1 text-gray-400 hover:text-gray-600 transition-colors rounded-md hover:bg-gray-100 shrink-0"
                        aria-label="Close modal"
                    >
                        <Cross_mark />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="px-6 pb-5">
                    {/* Enable / Disable Toggle */}
                    <div className="flex items-center gap-3 mb-5">
                        <Toggle
                            enabled={enabled}
                            onChange={(next) => {
                                setEnabled(next);
                                if (!next) {
                                    // Closing the dropdown when disabling keeps UI in sync
                                    setIsDropdownOpen(false);
                                }
                            }}
                            size="md"
                        />
                        <span className={`text-sm font-medium ${enabled ? 'text-gray-900' : 'text-gray-500'}`}>
                            {enabled ? 'Enabled' : 'Disabled'}
                        </span>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-100 mb-5" />

                    {/* Template Picker (or disabled message) */}
                    {enabled ? (
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Template
                            </label>
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                                    className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm text-left bg-white border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                                        ${isDropdownOpen ? 'border-blue-500' : 'border-gray-300 hover:border-gray-400'}
                                    `}
                                >
                                    <span className={selectedTemplate ? 'text-gray-900' : 'text-gray-400'}>
                                        {selectedTemplate ?? 'Select a template…'}
                                    </span>
                                    <ChevronDownIcon />
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute z-10 left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
                                        {templates.length === 0 ? (
                                            // Empty state — no templates yet
                                            <div className="px-3.5 py-3 text-sm text-gray-500 text-center">
                                                No templates created yet
                                            </div>
                                        ) : (
                                            // Render every template the user has saved in the
                                            // Proposal Generator. Selecting one persists the title
                                            // onto the current filter via FilterStore.
                                            <ul className="max-h-64 overflow-y-auto py-1">
                                                {templates.map((t) => {
                                                    const isSelected = selectedTemplate === t.title;
                                                    return (
                                                        <li key={t.id}>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSelectedTemplate(t.title);
                                                                    setIsDropdownOpen(false);
                                                                }}
                                                                className={`w-full flex items-center px-3.5 py-2.5 text-sm text-left transition-colors ${
                                                                    isSelected
                                                                        ? 'bg-blue-50 text-blue-700 font-medium'
                                                                        : 'text-gray-700 hover:bg-gray-50'
                                                                }`}
                                                            >
                                                                <span className="truncate">{t.title}</span>
                                                            </button>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        )}
                                        <div className="border-t border-gray-100" />
                                        {/* Create new template — navigate to the Proposal Generator page */}
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setIsDropdownOpen(false);
                                                onClose();
                                                navigate('/proposal-generator');
                                            }}
                                            className="w-full flex items-center gap-2 px-3.5 py-2.5 text-sm text-left text-gray-700 hover:bg-gray-50 transition-colors"
                                        >
                                            <PlusIcon />
                                            Create new template
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-start gap-2.5 px-3.5 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                            <span className="text-gray-400 mt-0.5 shrink-0">
                                <InfoIcon />
                            </span>
                            <p className="text-sm text-gray-600 leading-relaxed">
                                Proposal Generator is off. Matching jobs in this filter won't have an auto-generated proposal.
                            </p>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1"
                    >
                        Close
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={enabled && !selectedTemplate}
                        className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1
                            ${enabled && !selectedTemplate
                                ? 'bg-blue-400 cursor-not-allowed'
                                : 'bg-blue-600 hover:bg-blue-700'}
                        `}
                    >
                        {primaryActionLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}

export default AIProposalGeneratorModal;
