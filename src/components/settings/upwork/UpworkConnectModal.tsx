import React, { useState } from 'react'
import { BrandButton } from '../sections/MyProfileSection.tsx'

const BRAND_COLOR = '#155DFC';

type Step = 'intro' | 'authorize' | 'syncing' | 'success';

interface UpworkConnectModalProps {
    onComplete: () => Promise<void> | void; // writes to "DB" via the hook
    onClose: () => void;
}

// Multi-step "deep" connect flow. Intentionally separated from the section
// component so you can drop in a real OAuth redirect step here later without
// touching anything else.
function UpworkConnectModal({ onComplete, onClose }: UpworkConnectModalProps) {
    const [step, setStep] = useState<Step>('intro');

    const handleAuthorize = async () => {
        setStep('syncing');
        await onComplete();
        setStep('success');
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(17, 24, 39, 0.55)' }}
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
            >
                {step === 'intro' && (
                    <StepShell
                        title="Connect Upwork"
                        subtitle="We'll sync your profile, proposals and freelancers from Upwork."
                        onClose={onClose}
                    >
                        <ul className="text-sm text-gray-700 space-y-2 mb-6">
                            <li className="flex gap-2">
                                <Check /> Read your freelancer profile
                            </li>
                            <li className="flex gap-2">
                                <Check /> Sync job activity and proposals
                            </li>
                            <li className="flex gap-2">
                                <Check /> Keep data refreshed automatically
                            </li>
                        </ul>
                        <div className="flex justify-end gap-2">
                            <GhostButton onClick={onClose}>Cancel</GhostButton>
                            <BrandButton onClick={() => setStep('authorize')}>Continue</BrandButton>
                        </div>
                    </StepShell>
                )}

                {step === 'authorize' && (
                    <StepShell
                        title="Authorize Upwork"
                        subtitle="You'll be redirected to Upwork to approve access. No changes are made until you confirm."
                        onClose={onClose}
                    >
                        <div className="border border-gray-200 rounded-md p-4 mb-6 flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-full flex items-center justify-center"
                                style={{ backgroundColor: '#14A80014' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="#14A800">
                                    <path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z"/>
                                </svg>
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-gray-900">Upwork.com</div>
                                <div className="text-xs text-gray-500">Scopes: profile, proposals, freelancers</div>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <GhostButton onClick={() => setStep('intro')}>Back</GhostButton>
                            <BrandButton onClick={handleAuthorize}>Authorize</BrandButton>
                        </div>
                    </StepShell>
                )}

                {step === 'syncing' && (
                    <StepShell
                        title="Syncing your Upwork data"
                        subtitle="This usually takes a few seconds. Please don't close this window."
                        onClose={onClose}
                    >
                        <div className="flex flex-col items-center py-6">
                            <div className="w-10 h-10 rounded-full border-4 border-gray-200 animate-spin" style={{ borderTopColor: BRAND_COLOR }} />
                            <p className="text-sm text-gray-600 mt-4">Fetching profile…</p>
                        </div>
                    </StepShell>
                )}

                {step === 'success' && (
                    <StepShell
                        title="Upwork Profile Uploaded"
                        subtitle="Your Upwork account has been connected and synced."
                        onClose={onClose}
                    >
                        <div className="flex flex-col items-center py-4">
                            <div
                                className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
                                style={{ backgroundColor: `${BRAND_COLOR}15` }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={BRAND_COLOR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12" />
                                </svg>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <BrandButton onClick={onClose}>Done</BrandButton>
                        </div>
                    </StepShell>
                )}
            </div>
        </div>
    );
}

// -------- local helpers (kept private to keep the public API minimal) --------

function StepShell({
    title,
    subtitle,
    onClose,
    children,
}: {
    title: string;
    subtitle: string;
    onClose: () => void;
    children: React.ReactNode;
}) {
    return (
        <div>
            <div className="flex items-start justify-between px-6 pt-5 pb-3">
                <div>
                    <h3 className="text-base font-bold text-gray-900">{title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
                </div>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>
            <div className="border-t border-gray-200 px-6 py-5">{children}</div>
        </div>
    );
}

function GhostButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
    return (
        <button
            onClick={onClick}
            className="px-4 h-10 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
            {children}
        </button>
    );
}

function Check() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={BRAND_COLOR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="mt-1 shrink-0">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
}

export default UpworkConnectModal
