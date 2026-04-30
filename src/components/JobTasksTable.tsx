import React, { useEffect } from 'react'
import type { JSX } from 'react/jsx-runtime'

import LoadMoreButton from './LoadMoreButton.tsx'
import JobTableHeader from './JobTableHeader.tsx'
import ExpandableJobRow, { AccordionProvider } from './ExpandableJobRow.tsx'
import { ClientRankData } from './ClientRankBadge.tsx'
import { useJobStore } from './JobStore.tsx'
import { useFilterStore } from './FilterStore.tsx'
import { type Job, formatCurrency, formatHourlyRate, getReviewCount, getClientRank, filterJob, type FilterResult } from '../services/jobs'

export type JobRowData = {
    rowId: string;
    rowVariant: "even" | "odd";
    title: React.ReactNode;
    budget: React.ReactNode;
    published: string;
    dropdownInvokerId: string;
    clientRankData: ClientRankData;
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

function formatPublishedDate(dateString: string): string {
    if (!dateString) return 'Unknown';
    const publishedDate = new Date(dateString);
    if (isNaN(publishedDate.getTime())) return 'Unknown';
    const now = new Date();
    const diffMs = now.getTime() - publishedDate.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
}

function formatRegisteredDate(dateString: string | null | undefined): string {
    if (!dateString) return 'Unknown';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'Unknown';
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    } catch {
        return 'Unknown';
    }
}

const countryFlagMap: Record<string, string> = {
    'United States': '🇺🇸',
    'USA': '🇺🇸',
    'Canada': '🇨🇦',
    'United Kingdom': '🇬🇧',
    'UK': '🇬🇧',
    'Germany': '🇩🇪',
    'France': '🇫🇷',
    'Australia': '🇦🇺',
    'India': '🇮🇳',
    'Singapore': '🇸🇬',
    'Japan': '🇯🇵',
    'Brazil': '🇧🇷',
    'Netherlands': '🇳🇱',
    'Spain': '🇪🇸',
    'Sweden': '🇸🇪',
    'South Korea': '🇰🇷',
    'Mexico': '🇲🇽',
    'China': '🇨🇳',
    'Russia': '🇷🇺',
    'Ukraine': '🇺🇦',
    'Poland': '🇵🇱',
    'Italy': '🇮🇹',
    'Switzerland': '🇨🇭',
    'Austria': '🇦🇹',
    'Belgium': '🇧🇪',
    'Denmark': '🇩🇰',
    'Norway': '🇳🇴',
    'Finland': '🇫🇮',
    'Ireland': '🇮🇪',
    'New Zealand': '🇳🇿',
    'Indonesia': '🇮🇩',
    'UAE': '🇦🇪',
    'United Arab Emirates': '🇦🇪',
};

function getCountryFlag(countryName: string | null | undefined): string {
    if (!countryName) return '🌍';
    return countryFlagMap[countryName] || '🌍';
}

function mapJobToRowData(job: Job, index: number): JobRowData {
    const rowVariant = index % 2 === 0 ? "even" : "odd";
    const dropdownInvokerId = `actionsDropdown${Date.now()}${index}Invoker`;
    
    const budgetDisplay = job.budget_display || (
        job.budget_min && job.budget_max 
            ? `$${job.budget_min} - $${job.budget_max}`
            : job.budget_min 
                ? `$${job.budget_min}`
                : 'not specified'
    );
    
    const isBudgetRange = job.budget_min && job.budget_max;
    
    const totalSpentFormatted = formatCurrency(job.total_spent);
    const avgRateFormatted = formatHourlyRate(job.avg_hourly_rate_paid);
    const reviewCount = getReviewCount(job.reviews);
    const clientRating = job.client_rating ?? 0;
    const rankLevel = getClientRank(clientRating);
    
    return {
        rowId: `row-${job.job_id}`,
        rowVariant,
        title: job.title,
        budget: isBudgetRange ? (
            <div className="opacity-fade flex items-center gap-1 justify-start">
                <strong className="align-middle text-red-500">{budgetDisplay}</strong>
                {job.budget_type && <span className="text-xs text-gray-500">/ hr</span>}
            </div>
        ) : (
            <span className="opacity-fade text-xs text-gray-500">{budgetDisplay}</span>
        ),
        published: formatPublishedDate(job.published_at),
        dropdownInvokerId,
        clientRankData: {
            rankLevel: rankLevel,
            paymentVerified: job.payment_verified ?? false,
            totalSpent: totalSpentFormatted === '-' ? '-' : `${totalSpentFormatted} Spent`,
            hires: job.total_hires ?? 0,
            jobsPosted: job.total_hires ?? 0,
            hireRate: 0,
            openJobs: 0,
            starRating: clientRating,
            reviewCount: reviewCount,
            registeredDate: formatRegisteredDate(job.registered_at),
            country: job.client_country_name ?? 'Unknown',
            countryFlag: getCountryFlag(job.client_country_name),
            localTime: '',
            city: undefined,
        },
        jobData: {
            title: job.title,
            budgetDisplay: budgetDisplay,
            requiredConnects: job.required_connects ?? 10,
            rating: clientRating,
            reviewCount: reviewCount,
            totalSpent: totalSpentFormatted,
            avgHourlyRate: avgRateFormatted,
            clientLocation: job.client_country_name ?? 'Unknown',
            countryFlag: getCountryFlag(job.client_country_name),
            description: job.description ? [job.description] : ['No description available'],
            clientQuestions: job.client_questions ?? [],
            skills: job.skills ? job.skills.map((skill, i) => ({ 
                name: skill, 
                highlighted: i < 3 
            })) : [],
            hoursPerWeek: job.engagement ?? 'Not specified',
            duration: job.duration ?? 'Not specified',
            expertiseLevel: job.experience_level ?? 'Intermediate',
            projectType: job.job_type ?? 'Not specified',
            clientWorkHistory: job.client_work_history ?? 0,
            category: job.categories ? job.categories[0] ?? 'Not specified' : 'Not specified',
            platformUrl: job.platform_url ?? '',
        },
    };
}

function JobTasksTable({
    dataId
}: {
    dataId: string;
}) {
    const { jobs, isLoading, loadInitialJobs } = useJobStore();
    const {
        searchKeywords,
        excludeKeywords,
        searchInTitle,
        searchInDescription,
        searchInSkills,
        highlightKeywords,
        currentFilterId
    } = useFilterStore();
    
    useEffect(() => {
        loadInitialJobs();
    }, [loadInitialJobs]);
    
    const searchConfig = {
        searchInTitle,
        searchInDescription,
        searchInSkills
    };
    
    const sortedJobs = [...jobs].sort((a, b) => {
        const dateA = new Date(a.published_at).getTime();
        const dateB = new Date(b.published_at).getTime();
        return dateB - dateA;
    });
    
    // Apply keyword filtering
    const filteredJobs = sortedJobs
        .map((job, index) => {
            const filterResult = filterJob(
                job,
                searchKeywords,
                excludeKeywords,
                searchConfig,
                highlightKeywords
            );
            
            // Build the job row data
            const baseRow = mapJobToRowData(job, index);
            
            // Apply highlighting if enabled and we have results
            if (highlightKeywords && searchKeywords.length > 0) {
                return {
                    ...baseRow,
                    title: filterResult.highlightedTitle ?? baseRow.title,
                    jobData: {
                        ...baseRow.jobData,
                        description: filterResult.highlightedDescription ?? baseRow.jobData.description,
                        skills: filterResult.highlightedSkills ?? baseRow.jobData.skills
                    }
                };
            }
            
            return baseRow;
        })
        .filter((row, index) => {
            // Re-filter to only show matching jobs
            const filterResult = filterJob(
                sortedJobs[index],
                searchKeywords,
                excludeKeywords,
                searchConfig,
                false // Don't need highlighting for filtering
            );
            return filterResult.matches;
        });
    
    const jobRows = filteredJobs;

    return (
        <AccordionProvider>
            <table className="js-datatable table u-datatable__content u-datatable__trigger mb-0 border-bottom font-size-1 table-sm w-full">
                <thead>
                    <JobTableHeader dataId="0" />
                </thead>
                <tbody className="js-projects-list overflow-y-auto">
                    {isLoading ? (
                        <tr>
                            <td colSpan={100} className="text-center py-10">
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                    <span className="ml-3 text-gray-500">Loading jobs...</span>
                                </div>
                            </td>
                        </tr>
                    ) : jobRows.length === 0 ? (
                        <tr>
                            <td colSpan={100} className="text-center py-10">
                                <div className="text-gray-500">No jobs found</div>
                            </td>
                        </tr>
                    ) : (
                        jobRows.map((row) => (
                            <ExpandableJobRow
                                key={row.rowId}
                                rowId={row.rowId}
                                rowVariant={row.rowVariant}
                                title={row.title}
                                budget={row.budget}
                                published={row.published}
                                dropdownInvokerId={row.dropdownInvokerId}
                                clientRankData={row.clientRankData}
                                jobData={row.jobData}
                                currentFilterId={currentFilterId}
                            />
                        ))
                    )}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={100} className="text-center py-2 px-3">
                            <div className="m-5 text-center">
                                {!isLoading && jobRows.length > 0 && <LoadMoreButton />}
                            </div>
                        </td>
                    </tr>
                </tfoot>
            </table>
        </AccordionProvider>
    );
}

export function getJobRowsData(): JobRowData[] {
    return [];
}

export default JobTasksTable