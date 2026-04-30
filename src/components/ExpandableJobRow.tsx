import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'
import JobExpandedContent from './JobExpandedContent.tsx'
import Checkmark_circle from './icons/Checkmark_circle.tsx'
import ExternalProjectLink from './ExternalProjectLink.tsx'
import ActionsDropdownInvoker from './ActionsDropdownInvoker.tsx'
import ClientRankBadge, { ClientRankData } from './ClientRankBadge.tsx'
import { useJobStatusStore, JOB_STATUS_LABELS } from './JobStatusStore.tsx'

interface AccordionContextType {
    expandedRowId: string | null;
    setExpandedRowId: (id: string | null) => void;
}

export const AccordionContext = createContext<AccordionContextType>({
    expandedRowId: null,
    setExpandedRowId: () => {}
});

export const AccordionProvider = ({ children }: { children: React.ReactNode }) => {
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

    const contextValue = useMemo(() => ({
        expandedRowId,
        setExpandedRowId
    }), [expandedRowId]);

    return (
        <AccordionContext.Provider value={contextValue}>
            {children}
        </AccordionContext.Provider>
    );
};

export const useAccordion = () => useContext(AccordionContext);

const CaretIcon = ({ isExpanded }: { isExpanded: boolean }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
    >
        <polyline points="6 9 12 15 18 9"/>
    </svg>
);

interface ExpandableJobRowProps {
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
    currentFilterId?: string | null;
}

function ExpandableJobRow({
    rowId,
    rowVariant,
    title,
    budget,
    published,
    dropdownInvokerId,
    clientRankData,
    jobData,
    currentFilterId
}: ExpandableJobRowProps) {
    const { expandedRowId, setExpandedRowId } = useAccordion();
    const isExpanded = expandedRowId === rowId;
    const { getJobStatus } = useJobStatusStore();
    const jobStatus = getJobStatus(rowId);

    const handleToggle = useCallback(() => {
        setExpandedRowId(isExpanded ? null : rowId);
    }, [isExpanded, rowId, setExpandedRowId]);

    const handleRowClick = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (
            target.closest('button') ||
            target.closest('a') ||
            target.closest('input') ||
            target.closest('[role="menu"]')
        ) {
            return;
        }
        handleToggle();
    };

    const rowClassName = `
        task-listing group transition-colors duration-150
        ${rowVariant === "odd" ? "bg-slate-50" : "bg-white"}
        ${isExpanded ? "bg-blue-50/50" : "hover:bg-gray-50"}
    `;

    return (
        <>
            <tr className={rowClassName} onClick={handleRowClick}>
                <td className="cursor-pointer border-b border-gray-100 align-middle text-gray-600 font-normal min-w-40 w-full py-2 pl-3 last:pr-3 relative max-w-0 table-column-title">
                    <div className="flex items-center gap-2 pl-0.5 min-h-[30px]">
                        <span className={`text-gray-400 transition-transform duration-200 ${isExpanded ? '' : ''}`}>
                            <CaretIcon isExpanded={isExpanded} />
                        </span>
                        <span className="flex items-center">
                            <i className="icon-site-upwork-com mr-0"></i>
                        </span>
                        <div className="flex flex-col min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-1">
                                <span className="whitespace-nowrap text-ellipsis overflow-hidden text-sm">
                                    {title}
                                </span>
                                <span className="flex items-center gap-x-1.5 ml-auto pr-3">
                                    {jobStatus !== null && (
                                        <span className="inline-flex items-center gap-x-1 rounded-md border pl-1.5 pr-2 py-0.5 font-semibold w-fit whitespace-nowrap shrink-0 text-[11px] bg-blue-100 text-blue-700 border-blue-200">
                                            <Checkmark_circle />
                                            {JOB_STATUS_LABELS[jobStatus]}
                                        </span>
                                    )}
                                </span>
                            </div>
                        </div>
                    </div>
                </td>
                <td className="border-b border-gray-100 align-middle text-center py-2 px-3 min-w-[80px] w-[80px] table-column-budget">
                    <div className="text-sm whitespace-nowrap">
                        {budget}
                    </div>
                </td>
                <td className="border-b border-gray-100 align-middle text-center py-2 px-3 min-w-[100px] w-[100px] table-column-published">
                    <span className="text-sm text-gray-500 whitespace-nowrap">
                        {published}
                    </span>
                </td>
                <td className="border-b border-gray-100 align-middle text-center py-2 px-3 min-w-[150px] w-[150px] table-column-client">
                    <ClientRankBadge data={clientRankData} />
                </td>
                <td className="border-b border-gray-100 align-middle py-2 pl-3 pr-1 w-[1px] table-column-actions">
                    <ActionsDropdownInvoker
                        invokerId={dropdownInvokerId}
                        jobId={rowId}
                        currentFilterId={currentFilterId}
                    />
                </td>
            </tr>
            {isExpanded && (
                <tr className="expanded-row bg-blue-50/30">
                    <td colSpan={100} className="border-b border-gray-200 p-0">
                        <JobExpandedContent
                            jobId={rowId}
                            jobData={jobData}
                        />
                    </td>
                </tr>
            )}
        </>
    );
}

export default ExpandableJobRow