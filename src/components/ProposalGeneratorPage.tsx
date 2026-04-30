import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useTemplateStore } from './TemplateStore.tsx'
import ProposalTemplatesListPage from './ProposalTemplatesListPage.tsx'

// Overlapping documents illustration matching the reference image
const DocumentsIllustration = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="88"
        height="88"
        viewBox="0 0 88 88"
        fill="none"
        aria-hidden="true"
    >
        {/* Back document — lighter stroke, offset up-right */}
        <g
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#F8FAFF"
        >
            <path d="M32 8 h24 l10 10 v42 a4 4 0 0 1 -4 4 H32 a4 4 0 0 1 -4 -4 V12 a4 4 0 0 1 4 -4 z" />
            <path d="M56 8 v10 h10" />
        </g>
        {/* Front document — primary blue, with content lines */}
        <g
            stroke="#2563EB"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="#FFFFFF"
        >
            <path d="M22 20 h24 l10 10 v42 a4 4 0 0 1 -4 4 H22 a4 4 0 0 1 -4 -4 V24 a4 4 0 0 1 4 -4 z" />
            <path d="M46 20 v10 h10" />
            <line x1="26" y1="40" x2="48" y2="40" />
            <line x1="26" y1="48" x2="48" y2="48" />
            <line x1="26" y1="56" x2="42" y2="56" />
            <line x1="26" y1="64" x2="48" y2="64" />
        </g>
    </svg>
)

// Small green check-in-circle bullet
const CheckCircle = () => (
    <span
        style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 20,
            height: 20,
            borderRadius: '9999px',
            backgroundColor: '#22C55E',
            color: '#FFFFFF',
            flexShrink: 0,
        }}
        aria-hidden="true"
    >
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    </span>
)

const PlusIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
)

const LightbulbIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.74c.77.68 1.25 1.66 1.25 2.7V18h5.5v-.56c0-1.04.48-2.02 1.25-2.7A7 7 0 0 0 12 2z" />
    </svg>
)

// Ordered row-major to match the reference image:
// row 1:  Auto-insert...      |  Reference work history...
// row 2:  Showcase your...    |  Learns from winning...
const BENEFITS: { label: string }[] = [
    { label: 'Auto-insert client name & details' },
    { label: 'Reference work history & budgets' },
    { label: 'Showcase your profile & portfolio' },
    { label: 'Learns from winning proposals' },
]

function ProposalGeneratorPage() {
    const navigate = useNavigate()
    const { templates } = useTemplateStore()

    // Once the user has saved at least one template, the empty-state splash
    // no longer makes sense — show the gallery instead.
    if (templates.length > 0) {
        return <ProposalTemplatesListPage />
    }

    return (
        <main
            className="flex-1 flex items-center justify-center px-6 py-12"
            style={{ backgroundColor: '#F8FAFC' }}
        >
            <div className="w-full max-w-2xl flex flex-col items-center text-center">
                {/* Illustration */}
                <div className="mb-6">
                    <DocumentsIllustration />
                </div>

                {/* Heading + subtitle */}
                <h1 className="text-2xl font-semibold text-gray-900 mb-3">
                    Send proposals that convert
                </h1>
                <p className="text-sm text-gray-600 leading-relaxed max-w-lg mb-8">
                    No more copy-pasting. Create reusable templates and let AI craft
                    personalized cover letters for every opportunity.
                </p>

                {/* Two-column benefits grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-3 mb-8 text-left">
                    {BENEFITS.flat().map((b) => (
                        <div key={b.label} className="flex items-center gap-2.5">
                            <CheckCircle />
                            <span className="text-sm text-gray-700">{b.label}</span>
                        </div>
                    ))}
                </div>

                {/* Primary CTA */}
                <button
                    type="button"
                    onClick={() => navigate('/proposal-generator/new')}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 mb-8"
                >
                    <PlusIcon />
                    Create proposal template
                </button>

                {/* Tip callout */}
                <div
                    className="flex items-start gap-2.5 px-4 py-3 rounded-lg text-sm leading-relaxed w-full max-w-xl"
                    style={{ backgroundColor: '#EFF6FF', color: '#2563EB' }}
                >
                    <span style={{ color: '#2563EB' }} className="mt-0.5 shrink-0">
                        <LightbulbIcon />
                    </span>
                    <p>
                        Re-usable templates help you save time and be more productive,
                        especially if you repeat the same work over and over for every new project.
                    </p>
                </div>
            </div>
        </main>
    )
}

export default ProposalGeneratorPage
