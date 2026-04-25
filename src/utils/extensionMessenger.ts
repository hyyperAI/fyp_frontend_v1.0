export const EXTENSION_ID = 'ogkpippnjeanpefmaahcmokejkaeipjo';

export interface FYPProposalMessage {
  type: 'FYP_PROPOSAL';
  jobId: string;
  jobUrl: string;
  proposal: string;
  bidAmount: number;
  jobTitle?: string;
  budget?: string;
  timestamp: number;
}

export function extractJobIdFromUrl(url: string): string | null {
  if (!url) return null;
  
  const patterns = [
    /\/nx\/proposals\/job\/~(.*?)\/apply/,
    /\/nx\/jobs\/view\/([^/]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
}

export function buildUpworkApplyUrl(jobId: string): string {
  return `https://www.upwork.com/nx/proposals/job/~${jobId}/apply/`;
}

export async function sendProposalToExtension(data: FYPProposalMessage): Promise<boolean> {
  console.log('[extensionMessenger] Sending proposal to extension');
  console.log('[extensionMessenger] Data being sent:', {
    type: data.type,
    jobId: data.jobId,
    jobUrl: data.jobUrl,
    proposalLength: data.proposal?.length,
    proposalPreview: data.proposal?.substring(0, 100) + '...',
    bidAmount: data.bidAmount,
    jobTitle: data.jobTitle,
    timestamp: data.timestamp,
  });
  
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.chrome?.runtime) {
      console.warn('[extensionMessenger] Chrome extension runtime not available');
      resolve(false);
      return;
    }

    window.chrome.runtime.sendMessage(
      EXTENSION_ID,
      data,
      (response) => {
        if (window.chrome?.runtime?.lastError) {
          console.error('[extensionMessenger] Extension error:', window.chrome.runtime.lastError.message);
          resolve(false);
        } else {
          console.log('[extensionMessenger] Extension response:', response);
          resolve(true);
        }
      }
    );
  });
}

export async function sendProposalWithFallback(
  data: FYPProposalMessage,
  openInNewTab = true
): Promise<void> {
  const sent = await sendProposalToExtension(data);
  
  if (!sent) {
    console.log('Extension not available, storing in localStorage as fallback');
    localStorage.setItem('fyp_proposal', JSON.stringify(data));
  }
  
  if (openInNewTab && data.jobUrl) {
    window.open(data.jobUrl, '_blank');
  }
}