import React, { useCallback, useEffect, useState } from 'react'
import Modal from '../base_components/Modal.tsx'

// =====================================================================
// Public API — shapes a real backend would receive / return.
// Exported so callers (sidebar, job filter page) can build the request
// from their own state without depending on internal constants.
// =====================================================================

export interface ProposalJobDetails {
    /** Title of the job posting. */
    title: string
    /** Full job description text. */
    description: string
    /** Human-readable budget string (e.g. "$50 (fixed-price)" or "$10 - $30 /hr"). */
    budget: string
}

export interface ProposalTemplateSettings {
    /** AI instructions / prompt body the user configured on the template. */
    aiInstructions: string
    /** Model id selected on the template (e.g. "default", "gpt-4o", etc.). */
    modelId: string
    /** Human-friendly model name for telemetry / debugging. Optional. */
    modelName?: string
    /** Creativity control 0–2 (Upwork-style). */
    temperature: number
}

export interface ProposalGenerationRequest {
    jobDetails: ProposalJobDetails
    templateSettings: ProposalTemplateSettings
}

export interface ProposalGenerationResponse {
    coverLetter: string
}

// =====================================================================
// Service — the single seam between the UI and the backend.
// Swap the body of this function with a real fetch when backend lands.
// =====================================================================

/**
 * Sends the job + template context to the AI engine and returns the
 * generated cover letter. Supports AbortSignal so the modal can cancel
 * in-flight requests if the user closes or regenerates mid-flight.
 *
 * Backend integration (replace prototype body with this):
 *
 *   const res = await fetch('/api/proposals/generate', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(req),
 *     signal,
 *   })
 *   if (!res.ok) throw new Error(`Failed (${res.status})`)
 *   const data = (await res.json()) as ProposalGenerationResponse
 *   return data.coverLetter
 */
export function generateProposal(
    req: ProposalGenerationRequest,
    signal?: AbortSignal,
): Promise<string> {
    return new Promise<string>((resolve, reject) => {
        // Prototype only: simulate ~2s backend AI latency.
        const timer = setTimeout(() => {
            resolve(buildSampleCoverLetter(req))
        }, 2000)
        if (signal) {
            if (signal.aborted) {
                clearTimeout(timer)
                reject(new DOMException('Aborted', 'AbortError'))
                return
            }
            signal.addEventListener('abort', () => {
                clearTimeout(timer)
                reject(new DOMException('Aborted', 'AbortError'))
            })
        }
    })
}

// =====================================================================
// Icons
// =====================================================================

const CloseIcon = ({ size = 18 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <line x1="18" y1="6" x2="6" y2="18" />
        <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
)

const LightbulbIcon = ({ size = 18 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
        <path d="M9 18h6" />
        <path d="M10 22h4" />
    </svg>
)

const RefreshIcon = ({ size = 14 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M21 12a9 9 0 0 1-15.5 6.4L3 16" />
        <path d="M3 12a9 9 0 0 1 15.5-6.4L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M3 21v-5h5" />
    </svg>
)

const AlertIcon = ({ size = 16 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
)

// =====================================================================
// Loading skeleton — matches the reference loading image with a subtle
// left-to-right shimmer sliding across each placeholder bar.
// =====================================================================

function ProposalPreviewSkeleton() {
    return (
        <>
            <style>
                {`
                    @keyframes proposalShimmer {
                        0% { background-position: -400px 0; }
                        100% { background-position: 400px 0; }
                    }
                    .proposal-skeleton-bar {
                        background: linear-gradient(
                            90deg,
                            #EEF0F3 0%,
                            #F6F7F9 50%,
                            #EEF0F3 100%
                        );
                        background-size: 800px 100%;
                        animation: proposalShimmer 1.4s ease-in-out infinite;
                        border-radius: 6px;
                    }
                `}
            </style>

            {/* Header row: avatar circle + two stacked bars + right-aligned bars */}
            <div className="flex items-start gap-4 mb-7">
                <div
                    className="proposal-skeleton-bar shrink-0"
                    style={{ width: 56, height: 56, borderRadius: '50%' }}
                />
                <div className="flex-1 min-w-0 pt-2">
                    <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '60%' }} />
                    <div className="proposal-skeleton-bar" style={{ height: 10, width: '40%' }} />
                </div>
                <div className="shrink-0 pt-2" style={{ width: 120 }}>
                    <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
                    <div className="proposal-skeleton-bar" style={{ height: 10, width: '70%' }} />
                </div>
            </div>

            {/* First paragraph */}
            <div className="proposal-skeleton-bar mb-3" style={{ height: 10, width: '22%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-5" style={{ height: 10, width: '65%' }} />

            {/* Second paragraph */}
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-5" style={{ height: 10, width: '80%' }} />

            {/* Third paragraph */}
            <div className="proposal-skeleton-bar mb-3" style={{ height: 10, width: '24%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar mb-2" style={{ height: 10, width: '100%' }} />
            <div className="proposal-skeleton-bar" style={{ height: 10, width: '90%' }} />
        </>
    )
}

// =====================================================================
// Sample cover letter — used ONLY by the prototype `generateProposal`.
// The backend will replace this entirely; kept here so the prototype
// reflects the job title, budget and AI instructions the user sent in.
// =====================================================================

function buildSampleCoverLetter(req: ProposalGenerationRequest): string {
    const { jobDetails, templateSettings } = req
    const hasInstructions = templateSettings.aiInstructions.trim().length > 0
    const toneLine = hasInstructions
        ? `(AI tuned with your instructions — temperature ${templateSettings.temperature.toFixed(1)})`
        : `(Default tone — add AI instructions on the template to customize)`

    return `Hi there,

I read through your "${jobDetails.title}" posting and it looks like a great fit for my skill set. ${toneLine} Based on the scope and your ${jobDetails.budget} budget, I'm confident we can ship something you'll be proud of — quickly and without cutting corners.

Here's how I'd approach the work:
• Kick-off call to align on scope, tone, and any brand assets you already have
• Wireframe + design review before we write a line of code, so the direction is locked in early
• Iterative build with a shared preview link — you'll see progress every 24 hours
• Hand-off docs and a short Loom walkthrough so your team can maintain it afterwards

A few relevant highlights:
• 6+ years shipping production websites for startups and small agencies
• Strong grip on performance, SEO, and accessibility fundamentals
• Comfortable working async across time zones and communicating proactively

I've attached a couple of case studies that mirror what you're trying to do. Happy to jump on a quick call this week to walk you through them and answer any questions about the approach, timeline, or budget.

Looking forward to hearing from you,
Alex`
}

// =====================================================================
// Modal
// =====================================================================

export default function ProposalPreviewModal({
    jobDetails,
    templateSettings,
    onClose,
}: {
    jobDetails: ProposalJobDetails
    templateSettings: ProposalTemplateSettings
    onClose: () => void
}) {
    const [isLoading, setIsLoading] = useState<boolean>(true)
    const [coverLetter, setCoverLetter] = useState<string>('')
    const [error, setError] = useState<string | null>(null)
    // Bump this to trigger a re-run of the generation effect.
    const [generationNonce, setGenerationNonce] = useState<number>(0)

    // Kick off a generation whenever the job, settings, or regenerate nonce
    // changes. Wired so that closing the modal or triggering a regenerate
    // cancels the in-flight request via AbortController.
    useEffect(() => {
        const controller = new AbortController()
        let cancelled = false

        setIsLoading(true)
        setError(null)

        generateProposal(
            { jobDetails, templateSettings },
            controller.signal,
        )
            .then((letter) => {
                if (cancelled) return
                setCoverLetter(letter)
                setIsLoading(false)
            })
            .catch((err) => {
                if (cancelled) return
                if ((err as DOMException).name === 'AbortError') return
                setIsLoading(false)
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Something went wrong while generating the proposal.',
                )
            })

        return () => {
            cancelled = true
            controller.abort()
        }
    }, [jobDetails, templateSettings, generationNonce])

    const handleRegenerate = useCallback(() => {
        setGenerationNonce((n) => n + 1)
    }, [])

    return (
        <Modal onClose={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="proposal-preview-title"
                className="bg-white rounded-xl shadow-2xl flex flex-col"
                style={{
                    width: 'min(900px, calc(100vw - 32px))',
                    maxHeight: 'calc(100vh - 48px)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header — fixed (does not scroll) */}
                <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 shrink-0">
                    <h2
                        id="proposal-preview-title"
                        className="text-base font-semibold text-gray-900 leading-snug"
                    >
                        Proposal Preview for &ldquo;{jobDetails.title}&rdquo;
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close proposal preview"
                        className="shrink-0 text-gray-500 hover:text-gray-800 transition-colors p-1 -m-1"
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-5">
                    {/* Info banner */}
                    <div
                        className="flex items-start gap-3 rounded-lg px-4 py-3 mb-5"
                        style={{
                            backgroundColor: '#EFF6FF',
                            border: '1px solid #DBEAFE',
                            color: '#1E3A8A',
                        }}
                    >
                        <span className="shrink-0 mt-0.5" style={{ color: '#2563EB' }}>
                            <LightbulbIcon />
                        </span>
                        <p className="text-sm leading-relaxed" style={{ color: '#1E3A8A' }}>
                            This page is for <span className="font-semibold">testing your AI settings</span>.
                            You can generate, edit, and submit proposals directly from{' '}
                            <span className="font-semibold">job filter page</span> or apply on Upwork
                            with the <span className="font-semibold">Vollna Chrome Extension</span>.
                        </p>
                    </div>

                    {/* Cover letter label */}
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Cover Letter</h3>

                    {/* Cover letter body */}
                    <div
                        className="rounded-lg border border-gray-200 bg-white overflow-y-auto"
                        style={{ maxHeight: 460, padding: '18px 20px' }}
                    >
                        {isLoading ? (
                            <ProposalPreviewSkeleton />
                        ) : error ? (
                            <div
                                className="flex items-start gap-2 text-sm"
                                style={{ color: '#B91C1C' }}
                            >
                                <span className="shrink-0 mt-0.5">
                                    <AlertIcon />
                                </span>
                                <span>
                                    {error}{' '}
                                    <button
                                        type="button"
                                        onClick={handleRegenerate}
                                        className="underline underline-offset-2 font-medium"
                                        style={{ color: '#B91C1C' }}
                                    >
                                        Try again
                                    </button>
                                </span>
                            </div>
                        ) : (
                            <div
                                className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap"
                                style={{ fontFamily: 'inherit' }}
                            >
                                {coverLetter}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer — fixed (does not scroll) */}
                <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 shrink-0">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        Close
                    </button>
                    <button
                        type="button"
                        onClick={handleRegenerate}
                        disabled={isLoading}
                        className="inline-flex items-center gap-2 px-5 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <RefreshIcon />
                        {isLoading ? 'Generating…' : 'Regenerate'}
                    </button>
                </div>
            </div>
        </Modal>
    )
}
