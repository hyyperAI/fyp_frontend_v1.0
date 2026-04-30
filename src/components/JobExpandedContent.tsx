import React, { useState } from 'react'
import AIProposalGeneratorModal from './AIProposalGeneratorModal.tsx'
import { useFilterStore } from './FilterStore.tsx'
import { useJobStatusStore, type JobStatus } from './JobStatusStore.tsx'
import { useSavedProjectStore } from './SavedProjectStore.tsx'
import { formatCurrency, formatHourlyRate, getReviewCount } from '../services/jobs'
import { extractJobIdFromUrl } from '../utils/extensionMessenger'

type MarkStatus = Exclude<JobStatus, null>;
const MARK_STATUSES: readonly MarkStatus[] = ['viewed', 'applied', 'replied', 'hired'] as const;

const StarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" className="text-yellow-400">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
)

const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
    </svg>
)

const CalendarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
        <line x1="16" y1="2" x2="16" y2="6"/>
        <line x1="8" y1="2" x2="8" y2="6"/>
        <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
)

const BadgeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 7.4H22l-6 4.6 2.3 7-6.3-4.6L5.7 21l2.3-7-6-4.6h7.6z"/>
    </svg>
)

const FolderIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>
    </svg>
)

const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 3v5h5"/>
        <path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/>
        <path d="M12 7v5l4 2"/>
    </svg>
)

const BookmarkIcon = ({ filled = false }: { filled?: boolean }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill={filled ? '#F59E0B' : 'none'}
        stroke="#F59E0B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
    </svg>
)

const LightningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
)

const SendIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 2 11 13" />
        <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
)

const ExternalLinkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
)

interface JobExpandedContentProps {
    jobId: string;
    jobData: {
        title: string;
        budgetDisplay: string;
        requiredConnects: number;
        rating: number;
        reviewCount: number;
        totalSpent: string;
        avgHourlyRate: string;
        clientLocation: string;
        countryFlag: string;
        description: string[];
        clientQuestions: string[];
        skills: { name: string; highlighted: boolean }[];
        hoursPerWeek: string;
        duration: string;
        expertiseLevel: string;
        projectType: string;
        clientWorkHistory: number;
        category: string;
        platformUrl: string;
    };
}

function JobExpandedContent({ jobId, jobData }: JobExpandedContentProps) {
    const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);
    const { proposalTemplate } = useFilterStore();
    const isOneClickReady = proposalTemplate !== null;
    const { getJobStatus, setJobStatus } = useJobStatusStore();
    const activeStatus = getJobStatus(jobId);
    const { isSaved, toggleSaved } = useSavedProjectStore();
    const jobIsSaved = isSaved(jobId);

    const extractedJobId = extractJobIdFromUrl(jobData.platformUrl);
    
    const calculateBidAmount = (): number => {
        return 100;
    };

    const handleMarkAsChange = (field: MarkStatus) => {
        setJobStatus(jobId, field);
    };

    const reviewCount = getReviewCount(jobData.reviewCount);
    const rating = jobData.rating ?? 4.5;
    const totalSpentValue = typeof jobData.totalSpent === 'number' ? jobData.totalSpent : (jobData.totalSpent === '$0' || jobData.totalSpent === '-' ? null : parseFloat(jobData.totalSpent.replace(/[^0-9.]/g, '')));
    const totalSpentFormatted = formatCurrency(totalSpentValue);
    const avgRateValue = typeof jobData.avgHourlyRate === 'number' ? jobData.avgHourlyRate : (jobData.avgHourlyRate === '$0' || jobData.avgHourlyRate === '-' ? null : parseFloat(jobData.avgHourlyRate.replace(/[^0-9.]/g, '')));
    const avgRateFormatted = formatHourlyRate(avgRateValue);
    const hasPlatformUrl = jobData.platformUrl && jobData.platformUrl.length > 0;

    return (
        <div className="px-4 pb-4 pt-2 border-t border-gray-100 bg-white">
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-4 pb-3 border-b border-gray-100">
                <span className="flex items-center gap-1.5">
                    <span className="font-medium text-gray-700">Required Connects:</span>
                    <span>{jobData.requiredConnects}</span>
                </span>
                <span className="text-gray-300">|</span>
                <span className="flex items-center gap-1">
                    <span className="flex items-center gap-0.5">
                        {[...Array(5)].map((_, i) => (
                            <StarIcon key={i} />
                        ))}
                    </span>
                    <span className="font-medium">{rating.toFixed(1)}</span>
                    <span className="text-gray-500">({reviewCount} review{reviewCount !== 1 ? 's' : ''})</span>
                </span>
                <span className="font-medium">{totalSpentFormatted === '-' ? '-' : `${totalSpentFormatted} Spent`}</span>
                <span>
                    <span className="font-medium">{avgRateFormatted}/hr</span>
                    <span className="text-gray-500 text-xs ml-1">(avg hourly rate)</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <span className="text-lg">{jobData.countryFlag}</span>
                    <span>{jobData.clientLocation}</span>
                </span>
            </div>

            <div className="mb-4 space-y-3 text-gray-700 text-sm leading-relaxed">
                {jobData.description.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                ))}
            </div>

            {jobData.clientQuestions.length > 0 && (
                <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Client's questions:</h4>
                    <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                        {jobData.clientQuestions.map((question, index) => (
                            <li key={index}>{question}</li>
                        ))}
                    </ol>
                </div>
            )}

            <div className="flex flex-wrap gap-2 mb-4">
                {jobData.skills.map((skill, index) => (
                    <span
                        key={index}
                        className={`px-3 py-1 rounded-full text-sm border ${
                            skill.highlighted
                                ? 'bg-yellow-100 text-yellow-800 border-yellow-300'
                                : 'bg-gray-100 text-gray-700 border-gray-200'
                        }`}
                    >
                        {skill.name}
                    </span>
                ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                <span className="flex items-center gap-1.5">
                    <ClockIcon />
                    <span>{jobData.hoursPerWeek}</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <CalendarIcon />
                    <span>{jobData.duration}</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <BadgeIcon />
                    <span>{jobData.expertiseLevel}</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <FolderIcon />
                    <span>{jobData.projectType}</span>
                </span>
                <span className="flex items-center gap-1.5 text-blue-600 hover:underline cursor-pointer">
                    <HistoryIcon />
                    <span>Client's Work History ({jobData.clientWorkHistory} projects)</span>
                </span>
            </div>

            <div className="text-sm text-gray-500 mb-4">
                {jobData.category}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-gray-100">
                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-700">Mark as:</span>
                    {MARK_STATUSES.map((field) => (
                        <label key={field} className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer hover:text-gray-800">
                            <input
                                type="checkbox"
                                checked={activeStatus === field}
                                onChange={() => handleMarkAsChange(field)}
                                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="capitalize">{field}</span>
                        </label>
                    ))}
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => toggleSaved(jobId)}
                        aria-pressed={jobIsSaved}
                        className={`flex items-center gap-1.5 px-4 py-2 text-sm border rounded-full transition-colors ${
                            jobIsSaved
                                ? 'text-gray-700 bg-amber-50 border-amber-300 hover:bg-amber-100'
                                : 'text-gray-600 bg-white border-gray-200 hover:bg-gray-50'
                        }`}
                    >
                        <BookmarkIcon filled={jobIsSaved} />
                        <span>{jobIsSaved ? 'Remove job' : 'Save job'}</span>
                    </button>

                    {isOneClickReady ? (
                        <button
                            onClick={() => setIsProposalModalOpen(true)}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-300 rounded-full hover:bg-blue-100 transition-colors"
                            aria-label="Apply in 1 click"
                        >
                            <SendIcon />
                            <span>Apply in 1 click</span>
                        </button>
                    ) : (
                        <button
                            onClick={() => setIsProposalModalOpen(true)}
                            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-blue-600 bg-white border border-blue-400 rounded-full hover:bg-blue-50 transition-colors"
                        >
                            <LightningIcon />
                            <span>Generate Proposal & Apply</span>
                        </button>
                    )}

                    {hasPlatformUrl ? (
                        <a
                            href={jobData.platformUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-blue-600 transition-colors"
                        >
                            <span>Open project</span>
                            <ExternalLinkIcon />
                        </a>
                    ) : (
                        <span className="flex items-center gap-1.5 text-sm text-gray-400 cursor-not-allowed">
                            <span>Open project</span>
                            <ExternalLinkIcon />
                        </span>
                    )}
                </div>
            </div>

            <AIProposalGeneratorModal
                isOpen={isProposalModalOpen}
                onClose={() => setIsProposalModalOpen(false)}
                primaryActionLabel="Generate & apply"
                jobId={extractedJobId || undefined}
                jobUrl={jobData.platformUrl}
                bidAmount={calculateBidAmount()}
                jobTitle={jobData.title}
                jobDescription={jobData.description?.join('\n\n') || ''}
                jobBudget={jobData.budgetDisplay}
            />
        </div>
    );
}

export default JobExpandedContent