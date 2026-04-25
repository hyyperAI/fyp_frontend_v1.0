import { sendProposalToExtension, buildUpworkApplyUrl, type FYPProposalMessage } from './extensionMessenger';

export const DUMMY_PROPOSAL_DATA: FYPProposalMessage = {
  type: 'FYP_PROPOSAL',
  jobId: '022047838642393543276',
  jobUrl: 'https://www.upwork.com/nx/proposals/job/~022047838642393543276/apply/',
  proposal: `Dear Client,

I am an experienced React developer with over 5 years of expertise in building modern web applications. I have carefully reviewed your project requirements and I am confident I can deliver exceptional results.

My Key Qualifications:
- Expert in React, TypeScript, and modern JavaScript
- Experience with responsive design and CSS frameworks
- Strong problem-solving skills and attention to detail
- Excellent communication and timely delivery

I would love to discuss your project in detail and understand your specific requirements. Looking forward to working with you!

Best regards`,
  bidAmount: 150,
  jobTitle: 'React Developer Needed',
  budget: '$100 - $200',
  timestamp: Date.now(),
};

export async function testExtensionConnection(): Promise<boolean> {
  console.log('Testing extension connection with dummy data...');
  return sendProposalToExtension(DUMMY_PROPOSAL_DATA);
}

export function getDummyProposalForJob(jobId: string, jobTitle: string, budget: string): FYPProposalMessage {
  return {
    type: 'FYP_PROPOSAL',
    jobId: jobId,
    jobUrl: buildUpworkApplyUrl(jobId),
    proposal: `Dear Client,

I am excited to apply for the ${jobTitle} position. With my extensive experience in full-stack development and proven track record of delivering high-quality projects, I am confident I can meet and exceed your expectations.

Why Choose Me:
- Strong background in building scalable web applications
- Excellent problem-solving abilities and attention to detail
- Clear communication and regular updates
- Commitment to delivering on time and within budget

I would love to discuss how I can contribute to your project success. Looking forward to hearing from you!

Best regards`,
    bidAmount: calculateBidFromBudget(budget),
    jobTitle: jobTitle,
    budget: budget,
    timestamp: Date.now(),
  };
}

function calculateBidFromBudget(budget: string): number {
  const match = budget.match(/\$(\d+)\s*-\s*\$(\d+)/);
  if (match) {
    const min = parseInt(match[1], 10);
    const max = parseInt(match[2], 10);
    return Math.round((min + max) / 2);
  }
  
  const singleMatch = budget.match(/\$(\d+)/);
  if (singleMatch) {
    return parseInt(singleMatch[1], 10);
  }
  
  return 100;
}

if (typeof window !== 'undefined') {
  (window as unknown as { testExtensionConnection?: typeof testExtensionConnection }).testExtensionConnection = testExtensionConnection;
}