import React, { useState } from 'react'
import Modal from '../base_components/Modal.tsx'

// =====================================================================
// Public shape — what the backend returns when the user clicks
// "View details" on a card. Exported so the sidebar can build the
// object from its own list data (or a real fetch response).
// =====================================================================

export interface JobDetails {
    id: string
    title: string
    postedRelative: string
    budget: string // e.g. "$15 - $40 /hr" or "$400 (fixed-price)"
    connects: number
    description: string
    tags: string[]

    // Client information
    rating: number
    reviewCount: number
    avgHourlyRate?: string
    paymentVerified: boolean
    hireRate: string
    timezone: string
    companySize: string
    openJobs: number
    totalSpent: string
    location: string
    totalHires: number
    hoursPaid: string
    industry: string
    jobsPosted: number
    memberSince: string

    // Project details
    duration: string
    engagement: string
    experienceLevel: string
    projectType: string

    // Optional external link
    upworkUrl?: string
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

const ExpandIcon = ({ size = 16 }: { size?: number }) => (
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
        <polyline points="15 3 21 3 21 9" />
        <polyline points="9 21 3 21 3 15" />
        <line x1="21" y1="3" x2="14" y2="10" />
        <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
)

const CollapseIcon = ({ size = 16 }: { size?: number }) => (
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
        <polyline points="4 14 10 14 10 20" />
        <polyline points="20 10 14 10 14 4" />
        <line x1="14" y1="10" x2="21" y2="3" />
        <line x1="3" y1="21" x2="10" y2="14" />
    </svg>
)

const StarIcon = ({ size = 14 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="#F59E0B"
        stroke="#F59E0B"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
)

const CheckCircleIcon = ({ size = 14 }: { size?: number }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
)

const ExternalLinkIcon = ({ size = 14 }: { size?: number }) => (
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
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        <polyline points="15 3 21 3 21 9" />
        <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
)

const SparkleIcon = ({ size = 14 }: { size?: number }) => (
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
        <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
        <path d="M5 3v4" />
        <path d="M19 17v4" />
        <path d="M3 5h4" />
        <path d="M17 19h4" />
    </svg>
)

// =====================================================================
// Field — a single "Label / Value" cell used inside the two-column
// grids. Keeps spacing, typography and empty-state handling in one place.
// =====================================================================

function Field({
    label,
    children,
}: {
    label: string
    children: React.ReactNode
}) {
    return (
        <div style={{marginTop: "0px", marginBottom: "0px", paddingTop: "2px", paddingBottom: "2px"}}>
            <div className="text-xs text-gray-500 mb-1">{label}</div>
            <div className="text-sm font-semibold text-gray-900 leading-snug">
                {children}
            </div>
        </div>
    )
}

// =====================================================================
// Modal
// =====================================================================

export default function JobDetailsModal({
    job,
    onClose,
    onPreviewProposal,
}: {
    job: JobDetails
    onClose: () => void
    /**
     * Invoked when the user clicks "Preview Proposal" in the footer.
     * The parent is responsible for closing this modal and opening the
     * Proposal Preview modal with the same job context so the AI has
     * every client detail (spend, hire rate, etc.) available.
     */
    onPreviewProposal: (job: JobDetails) => void
}) {
    const [isFullScreen, setIsFullScreen] = useState(false)

    // Width / height adapts to fullscreen toggle. We avoid 100vw so the
    // modal still has a small breathing gutter even in fullscreen mode.
    const shellStyle: React.CSSProperties = isFullScreen
        ? {
              width: 'calc(100vw - 24px)',
              height: 'calc(100vh - 24px)',
              maxHeight: 'calc(100vh - 24px)',
          }
        : {
              width: 'min(720px, calc(100vw - 32px))',
              maxHeight: 'calc(100vh - 48px)',
          }

    return (
        <Modal onClose={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="job-details-title"
                className="bg-white rounded-xl shadow-2xl flex flex-col"
                style={shellStyle}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header — fixed (does not scroll). Houses the Full Screen
                    and Close controls; the job title sits in the scrollable
                    body so the header stays visually light. */}
                <div className="flex items-center justify-end gap-1 px-4 pt-3 pb-2 shrink-0 border-b border-gray-100">
                    <button
                        type="button"
                        onClick={() => setIsFullScreen((v) => !v)}
                        aria-label={isFullScreen ? 'Exit full screen' : 'Enter full screen'}
                        title={isFullScreen ? 'Exit full screen' : 'Full screen'}
                        className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        {isFullScreen ? <CollapseIcon /> : <ExpandIcon />}
                    </button>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close job details"
                        title="Close"
                        className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 min-h-0 overflow-y-auto px-6 pt-4 pb-5">
                    {/* ============================================================
                        Section 1: Header & Description
                    ============================================================ */}
                    <section className="mb-6">
                        <div className="text-xs text-gray-500 mb-2">
                            Posted {job.postedRelative}
                        </div>

                        <h2
                            id="job-details-title"
                            className="text-[22px] font-semibold text-gray-900 leading-snug mb-3"
                        >
                            {job.title}
                        </h2>

                        {/* Budget + connects */}
                        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-sm text-gray-800 mb-4">
                            <span className="font-semibold text-gray-900">{job.budget}</span>
                            <span className="text-gray-300">•</span>
                            <span className="font-semibold text-gray-900">
                                {job.connects} connects
                            </span>
                        </div>

                        {/* Description — multi-paragraph aware */}
                        <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
                            {job.description}
                        </div>

                        {/* Tags — light-grey pills */}
                        {job.tags.length > 0 && (
                            <div className="flex items-center flex-wrap gap-1.5 mt-4">
                                {job.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center px-3 py-1 text-[12px] font-medium text-gray-700 bg-gray-100 rounded-full"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Thin divider between sections */}
                    <div className="border-t border-gray-100 my-5" />

                    {/* ============================================================
                        Section 2: Client Information
                    ============================================================ */}
                    <section className="mb-6" style={{paddingLeft: "0px", paddingRight: "0px", marginTop: "-6px", marginBottom: "-6px"}}>
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">
                            Client Information
                        </h3>

                        <div className="grid grid-cols-2 gap-x-8 gap-y-5" style={{marginTop: "1px", marginBottom: "1px", marginLeft: "0px", marginRight: "0px", paddingLeft: "0px", paddingRight: "0px", paddingTop: "0px", paddingBottom: "0px", gap: "16px"}}>
                            {/* --- Left column --- */}
                            <Field label="Rating">
                                <span className="inline-flex items-center gap-1.5">
                                    <StarIcon />
                                    <span>{job.rating.toFixed(1)}</span>
                                    <span className="text-gray-500 font-normal">
                                        ({job.reviewCount} reviews)
                                    </span>
                                </span>
                            </Field>

                            {/* --- Right column --- */}
                            <Field label="Total Spent">{job.totalSpent}</Field>

                            <Field label="Avg. Hourly Rate">
                                {job.avgHourlyRate ?? '—'}
                            </Field>
                            <Field label="Location">{job.location}</Field>

                            <Field label="Payment">
                                {job.paymentVerified ? (
                                    <span
                                        className="inline-flex items-center gap-1.5"
                                        style={{ color: '#059669' }}
                                    >
                                        <CheckCircleIcon />
                                        <span>Verified</span>
                                    </span>
                                ) : (
                                    <span className="text-gray-500">Unverified</span>
                                )}
                            </Field>
                            <Field label="Total Hires">{job.totalHires}</Field>

                            <Field label="Hire Rate">{job.hireRate}</Field>
                            <Field label="Hours Paid">{job.hoursPaid}</Field>

                            <Field label="Timezone">{job.timezone}</Field>
                            <Field label="Industry">{job.industry}</Field>

                            <Field label="Company Size">{job.companySize}</Field>
                            <Field label="Jobs Posted">{job.jobsPosted}</Field>

                            <Field label="Open Jobs">{job.openJobs}</Field>
                            <Field label="Member Since">{job.memberSince}</Field>
                        </div>
                    </section>

                    <div className="border-t border-gray-100 my-5" />

                    {/* ============================================================
                        Section 3: Project Details
                    ============================================================ */}
                    <section>
                        <h3 className="text-sm font-semibold text-gray-900 mb-4">
                            Project Details
                        </h3>

                        <div className="grid grid-cols-2 gap-x-8 gap-y-5" style={{gap: "16px"}}>
                            <Field label="Duration">{job.duration}</Field>
                            <Field label="Experience Level">{job.experienceLevel}</Field>
                            <Field label="Engagement">{job.engagement}</Field>
                            <Field label="Project Type">{job.projectType}</Field>
                        </div>
                    </section>
                </div>

                {/* Footer — fixed (does not scroll) */}
                <div className="flex items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 shrink-0" style={{gap: "12px"}}>
                    <a
                        href={job.upworkUrl ?? '#'}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-800 hover:text-blue-600 transition-colors"
                    >
                        View job on Upwork
                        <ExternalLinkIcon />
                    </a>

                    <button
                        type="button"
                        onClick={() => onPreviewProposal(job)}
                        className="inline-flex items-center gap-2 px-5 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                    >
                        <SparkleIcon />
                        Preview Proposal
                    </button>
                </div>
            </div>
        </Modal>
    )
}
