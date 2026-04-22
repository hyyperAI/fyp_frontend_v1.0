import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import LoadMoreButton from './LoadMoreButton.tsx'
import JobTableHeader from './JobTableHeader.tsx'
import ExpandableJobRow, { AccordionProvider } from './ExpandableJobRow.tsx'
import { ClientRankData } from './ClientRankBadge.tsx'

export type JobRowData = {
    rowId: string;
    rowVariant: "even" | "odd";
    title: React.ReactNode;
    budget: React.ReactNode;
    published: string;
    dropdownInvokerId: string;
    clientRankData: ClientRankData;
    jobData: {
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
    };
}

function JobTasksTable({
    dataId
}: {
    dataId: string;
}) {
    const jobRows = getJobRowsData();

    return (
        <AccordionProvider>
            <table className="js-datatable table u-datatable__content u-datatable__trigger mb-0 border-bottom font-size-1 table-sm w-full">
                <thead>
                    <JobTableHeader dataId="0" />
                </thead>
                <tbody className="js-projects-list overflow-y-auto">
                    {jobRows.map((row) => (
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
                        />
                    ))}
                </tbody>
                <tfoot>
                    <tr>
                        <td colSpan={100} className="text-center py-2 px-3">
                            <div className="m-5 text-center">
                                <LoadMoreButton />
                            </div>
                        </td>
                    </tr>
                </tfoot>
            </table>
        </AccordionProvider>
    );
}

// Generate sample job data for each row
export function getJobRowsData(): JobRowData[] {
    const sampleJobData = {
        requiredConnects: 20,
        rating: 4.83,
        reviewCount: 4,
        totalSpent: "$3.2K",
        avgHourlyRate: "$20.00",
        clientLocation: "Singapore",
        countryFlag: "🇸🇬",
        description: [
            "TalentFB is looking for a WordPress expert to audit the current web pages and provide recommendations, optimisations and best practices.",
            "We need someone creative, with great communication skills, a great sense of design.",
            "If that sounds like you, happy to connect and discuss."
        ],
        clientQuestions: [
            "Describe your recent experience with similar projects"
        ],
        skills: [
            { name: "Landing Page", highlighted: true },
            { name: "Website", highlighted: false },
            { name: "User Flow", highlighted: false },
            { name: "WordPress", highlighted: true },
            { name: "Web Development", highlighted: false },
            { name: "Web Design", highlighted: false },
            { name: "CSS", highlighted: false },
            { name: "Website Customization", highlighted: false }
        ],
        hoursPerWeek: "Less than 30 hrs/week",
        duration: "1 to 3 months",
        expertiseLevel: "Expert",
        projectType: "Ongoing project",
        clientWorkHistory: 5,
        category: "Web, Mobile & Software Dev, Web & Mobile Design"
    };

    // Sample client rank data generator
    const createClientRankData = (
        rankLevel: 1 | 2 | 3 | 4 | 5,
        totalSpent: string,
        hires: number,
        jobsPosted: number,
        hireRate: number,
        openJobs: number,
        starRating: number,
        reviewCount: number,
        registeredDate: string,
        country: string,
        countryFlag: string,
        localTime: string,
        city?: string
    ): ClientRankData => ({
        rankLevel,
        paymentVerified: true,
        totalSpent,
        hires,
        jobsPosted,
        hireRate,
        openJobs,
        starRating,
        reviewCount,
        registeredDate,
        country,
        countryFlag,
        localTime,
        city
    });

    const rows: JobRowData[] = [
        {
            rowId: "row-0",
            rowVariant: "even",
            title: (
                <>
                    <span className="keyword-highlighted">WordPress</span>
                    {" Website Optimization"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$8 - $25</strong>
                    <span className="text-xs text-gray-500">/ hr</span>
                </div>
            ),
            published: "20 minutes ago",
            dropdownInvokerId: "actionsDropdown74035220Invoker",
            clientRankData: createClientRankData(4, "$5", 2, 2, 100, 1, 5.00, 1, "Jul 7, 2023", "Canada", "🇨🇦", "1:25 AM", "VAUGHAN"),
            jobData: { ...sampleJobData }
        },
        {
            rowId: "row-1",
            rowVariant: "odd",
            title: (
                <>
                    {"A "}
                    <span className="keyword-highlighted">framer</span>
                    {" "}
                    <span className="keyword-highlighted">landing page</span>
                    {" developer for my "}
                    <span className="keyword-highlighted">landing page</span>
                    {" agency"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$10 - $30</strong>
                    <span className="text-xs text-gray-500">/ hr</span>
                </div>
            ),
            published: "26 minutes ago",
            dropdownInvokerId: "actionsDropdown74035193Invoker",
            clientRankData: createClientRankData(3, "$5.1K", 8, 15, 53, 2, 4.50, 8, "Mar 15, 2022", "United States", "🇺🇸", "10:30 PM", "NEW YORK"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 15,
                rating: 4.5,
                reviewCount: 8,
                totalSpent: "$5.1K",
                clientLocation: "United States",
                countryFlag: "🇺🇸",
                description: [
                    "We are looking for a skilled Framer developer to join our landing page agency.",
                    "You will be responsible for creating high-converting landing pages using Framer.",
                    "Experience with motion design and animations is a plus."
                ],
                skills: [
                    { name: "Framer", highlighted: true },
                    { name: "Landing Page", highlighted: true },
                    { name: "Web Design", highlighted: false },
                    { name: "UI/UX", highlighted: false },
                    { name: "Motion Design", highlighted: false }
                ]
            }
        },
        {
            rowId: "row-2",
            rowVariant: "even",
            title: (
                <>
                    {"Website Transfer from Gemini to "}
                    <span className="keyword-highlighted">Framer</span>
                    {" Page"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$70</strong>
                </div>
            ),
            published: "29 minutes ago",
            dropdownInvokerId: "actionsDropdown74035180Invoker",
            clientRankData: createClientRankData(4, "$8.5K", 12, 20, 60, 1, 4.90, 12, "Jan 20, 2021", "Germany", "🇩🇪", "6:30 AM", "BERLIN"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 10,
                rating: 4.9,
                reviewCount: 12,
                totalSpent: "$8.5K",
                clientLocation: "Germany",
                countryFlag: "🇩🇪"
            }
        },
        {
            rowId: "row-3",
            rowVariant: "odd",
            title: (
                <>
                    <span className="keyword-highlighted">Framer</span>
                    {" Website Design Specialist"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$18 - $40</strong>
                    <span className="text-xs text-gray-500">/ hr</span>
                </div>
            ),
            published: "31 minutes ago",
            dropdownInvokerId: "actionsDropdown74035170Invoker",
            clientRankData: createClientRankData(4, "$12K", 18, 25, 72, 3, 4.75, 15, "Sep 5, 2020", "Canada", "🇨🇦", "12:30 AM", "TORONTO"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 25,
                clientLocation: "Canada",
                countryFlag: "🇨🇦"
            }
        },
        {
            rowId: "row-4",
            rowVariant: "even",
            title: (
                <>
                    <span className="keyword-highlighted">WordPress</span>
                    {" Content Uploader for LGBT Lifestyle Magazine"}
                </>
            ),
            budget: (
                <span className="opacity-fade text-xs text-gray-500">not specified</span>
            ),
            published: "45 minutes ago",
            dropdownInvokerId: "actionsDropdown74035130Invoker",
            clientRankData: createClientRankData(3, "$2.3K", 5, 8, 62, 1, 4.20, 5, "Nov 12, 2022", "United Kingdom", "🇬🇧", "5:30 AM", "LONDON"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 12,
                clientLocation: "United Kingdom",
                countryFlag: "🇬🇧"
            }
        },
        {
            rowId: "row-5",
            rowVariant: "odd",
            title: (
                <>
                    {"SEO and "}
                    <span className="keyword-highlighted">WordPress</span>
                    {" Expert Needed for Website Optimization"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$400</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74035027Invoker",
            clientRankData: createClientRankData(1, "$500", 2, 10, 20, 5, 3.50, 2, "Dec 1, 2023", "India", "🇮🇳", "11:00 AM", "MUMBAI"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 30,
                rating: 3.5,
                reviewCount: 2,
                totalSpent: "$500",
                clientLocation: "India",
                countryFlag: "🇮🇳"
            }
        },
        {
            rowId: "row-6",
            rowVariant: "even",
            title: (
                <>
                    {"Full-Stack Web Developer Needed for "}
                    <span className="keyword-highlighted">WordPress</span>
                    {" & Custom PHP Development"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$5</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74034993Invoker",
            clientRankData: createClientRankData(5, "$45K", 32, 40, 80, 2, 4.95, 30, "Feb 14, 2019", "Australia", "🇦🇺", "3:30 PM", "SYDNEY"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Australia",
                countryFlag: "🇦🇺"
            }
        },
        {
            rowId: "row-7",
            rowVariant: "odd",
            title: (
                <>
                    {"Add a colour coded map page to an existing "}
                    <span className="keyword-highlighted">wordpress</span>
                    {" website."}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$20</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74034979Invoker",
            clientRankData: createClientRankData(5, "$28K", 25, 30, 83, 1, 4.88, 22, "Jun 8, 2020", "Netherlands", "🇳🇱", "6:30 AM", "AMSTERDAM"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Netherlands",
                countryFlag: "🇳🇱"
            }
        },
        {
            rowId: "row-8",
            rowVariant: "even",
            title: (
                <>
                    {"Custom "}
                    <span className="keyword-highlighted">WordPress</span>
                    {" Website Development Specialist Needed"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$5</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74034938Invoker",
            clientRankData: createClientRankData(5, "$52K", 40, 50, 80, 4, 4.92, 38, "Apr 22, 2018", "France", "🇫🇷", "6:30 AM", "PARIS"),
            jobData: {
                ...sampleJobData,
                clientLocation: "France",
                countryFlag: "🇫🇷"
            }
        },
        {
            rowId: "row-9",
            rowVariant: "odd",
            title: (
                <>
                    {"Need an architect to "}
                    <span className="keyword-highlighted">redesign</span>
                    {" a 35x40m building (GF, 4 floors + annex). Available in PDF"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$50</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74034920Invoker",
            clientRankData: createClientRankData(3, "$1.8K", 4, 12, 33, 3, 4.00, 3, "Aug 30, 2023", "Brazil", "🇧🇷", "2:30 AM", "SÃO PAULO"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Brazil",
                countryFlag: "🇧🇷"
            }
        },
        {
            rowId: "row-10",
            rowVariant: "even",
            title: (
                <>
                    {"Create Simple "}
                    <span className="keyword-highlighted">Wordpress</span>
                    {" Website in VPS server"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$100</strong>
                </div>
            ),
            published: "1 hour ago",
            dropdownInvokerId: "actionsDropdown74034858Invoker",
            clientRankData: createClientRankData(5, "$35K", 28, 35, 80, 2, 4.85, 25, "May 15, 2019", "Japan", "🇯🇵", "2:30 PM", "TOKYO"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Japan",
                countryFlag: "🇯🇵"
            }
        },
        {
            rowId: "row-11",
            rowVariant: "odd",
            title: (
                <>
                    <span className="keyword-highlighted">WordPress</span>
                    {" Portfolio Deployment on EasyWP"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$20</strong>
                </div>
            ),
            published: "2 hours ago",
            dropdownInvokerId: "actionsDropdown74034816Invoker",
            clientRankData: createClientRankData(3, "$3.2K", 6, 14, 43, 2, 4.30, 5, "Oct 10, 2022", "South Korea", "🇰🇷", "2:30 PM", "SEOUL"),
            jobData: {
                ...sampleJobData,
                clientLocation: "South Korea",
                countryFlag: "🇰🇷"
            }
        },
        {
            rowId: "row-12",
            rowVariant: "even",
            title: "Webhook integration for stripe payment",
            budget: (
                <span className="opacity-fade text-xs text-gray-500">not specified</span>
            ),
            published: "2 hours ago",
            dropdownInvokerId: "actionsDropdown74034788Invoker",
            clientRankData: createClientRankData(1, "$200", 1, 5, 20, 3, 3.00, 1, "Jan 5, 2024", "Mexico", "🇲🇽", "11:30 PM", "MEXICO CITY"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Mexico",
                countryFlag: "🇲🇽"
            }
        },
        {
            rowId: "row-13",
            rowVariant: "odd",
            title: "F&B Saas platform developer",
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$7,000</strong>
                </div>
            ),
            published: "2 hours ago",
            dropdownInvokerId: "actionsDropdown74034762Invoker",
            clientRankData: createClientRankData(3, "$25K", 15, 30, 50, 2, 4.40, 12, "Jul 22, 2021", "Sweden", "🇸🇪", "6:30 AM", "STOCKHOLM"),
            jobData: {
                ...sampleJobData,
                requiredConnects: 50,
                totalSpent: "$25K",
                clientLocation: "Sweden",
                countryFlag: "🇸🇪"
            }
        },
        {
            rowId: "row-14",
            rowVariant: "even",
            title: (
                <>
                    {"Multilingual High-Converting "}
                    <span className="keyword-highlighted">Landing Page</span>
                    {" Development"}
                </>
            ),
            budget: (
                <div className="opacity-fade flex items-center gap-1 justify-start">
                    <strong className="align-middle text-red-500">$60</strong>
                </div>
            ),
            published: "2 hours ago",
            dropdownInvokerId: "actionsDropdown74034715Invoker",
            clientRankData: createClientRankData(5, "$68K", 45, 55, 82, 3, 4.97, 42, "Mar 3, 2018", "Spain", "🇪🇸", "6:30 AM", "MADRID"),
            jobData: {
                ...sampleJobData,
                clientLocation: "Spain",
                countryFlag: "🇪🇸"
            }
        }
    ];

    return rows;
}

export default JobTasksTable
