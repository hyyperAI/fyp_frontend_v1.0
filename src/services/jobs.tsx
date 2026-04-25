import { API_CONFIG, API_HEADERS } from '../config/api';

export interface Job {
  job_id: string;
  external_job_id: string;
  platform: string;
  title: string;
  description: string;
  skills: string[];
  budget_min: number;
  budget_max: number;
  budget_type: string;
  budget_display: string;
  experience_level: string;
  job_type: string;
  duration: string;
  engagement: string;
  categories: string[];
  client_rating: number;
  client_country_name: string;
  platform_url: string;
  published_at: string;
  ingested_at: string;
  reviews: number;
  total_spent: number;
  avg_hourly_rate_paid: number;
  client_work_history: number;
  total_hires: number;
  payment_verified: boolean;
  registered_at: string;
  client_questions: string[];
}

export interface JobsResponse {
  jobs: Job[];
  total: number;
}

export interface RecentJobsResponse {
  jobs: Job[];
  total: number;
}

export async function fetchJobs(
  limit: number = 100,
  offset: number = 0
): Promise<JobsResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.JOBS}?${params}`, {
    method: 'GET',
    headers: API_HEADERS,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch jobs: ${response.status}`);
  }

  return response.json();
}

export async function fetchRecentJobs(minutes: number = 60): Promise<RecentJobsResponse> {
  const params = new URLSearchParams({
    minutes: String(minutes),
  });

  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.JOBS_RECENT}?${params}`, {
    method: 'GET',
    headers: API_HEADERS,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch recent jobs: ${response.status}`);
  }

  return response.json();
}

export async function fetchJobById(jobId: string): Promise<Job> {
  const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.JOBS}${jobId}`, {
    method: 'GET',
    headers: API_HEADERS,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch job: ${response.status}`);
  }

  return response.json();
}

export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || amount <= 0) return '-';
  if (amount < 1000) return `$${Math.round(amount)}`;
  if (amount < 1000000) {
    const thousands = amount / 1000;
    return `$${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
  }
  const millions = amount / 1000000;
  return `$${millions.toFixed(1)}M`;
}

export function formatHourlyRate(rate: number | null | undefined): string {
  if (rate === null || rate === undefined || rate <= 0) return '-';
  return `$${rate % 1 === 0 ? rate : rate.toFixed(2)}`;
}

export function getDurationBadge(duration: string | null | undefined): { text: string; visible: boolean } {
  if (!duration) return { text: '', visible: false };
  const lower = duration.toLowerCase();
  if (lower.includes('1 to 3 months') || lower.includes('3 months') || lower.includes('> 3 months')) {
    return { text: '≥ 3 months', visible: true };
  }
  if (lower.includes('less than 1 month') || lower.includes('less than 30')) {
    return { text: '<30 hrs/week', visible: true };
  }
  return { text: duration, visible: true };
}

export function formatHoursPerWeek(hours: string | null | undefined): string {
  if (!hours || hours === 'Not specified' || hours === 'not specified') {
    return '<30';
  }
  const lower = hours.toLowerCase();
  if (lower.includes('less than 30') || lower.includes('<30')) {
    return '<30';
  }
  return hours;
}

export function getReviewCount(count: number | null | undefined): number {
  if (count === null || count === undefined || count < 0) return 0;
  return count;
}

export function formatTotalSpent(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || amount <= 0) return '-';
  return formatCurrency(amount);
}

export function getClientRank(rating: number | null | undefined): 1 | 2 | 3 | 4 | 5 {
  if (rating === null || rating === undefined || rating === 0) return 3;
  if (rating >= 4.8) return 5;
  if (rating >= 4.5) return 4;
  if (rating >= 3.5) return 3;
  if (rating >= 2.0) return 2;
  return 1;
}

// ============================================================================
// Keyword Search & Filter Utilities
// ============================================================================

export interface SearchConfig {
  searchInTitle: boolean;
  searchInDescription: boolean;
  searchInSkills: boolean;
}

export interface FilterResult {
  matches: boolean;
  hasExcludeMatch?: boolean;
  highlightedTitle?: React.ReactNode;
  highlightedDescription?: React.ReactNode[];
  highlightedSkills?: { name: string; highlighted: boolean }[];
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function highlightText(text: string, keywords: string[]): React.ReactNode {
  if (!keywords || keywords.length === 0) return text;
  
  const escapedKeywords = keywords.map(escapeRegExp);
  const regex = new RegExp(`(${escapedKeywords.join('|')})`, 'gi');
  const parts = text.split(regex);
  
  return parts.map((part, i) => {
    const isKeyword = keywords.some(k => k.toLowerCase() === part.toLowerCase());
    return isKeyword ? (
      <mark key={i} className="bg-yellow-200 px-0.5 rounded">{part}</mark>
    ) : part;
  });
}

export function highlightSkills(
  skills: string[],
  keywords: string[]
): { name: string; highlighted: boolean }[] {
  if (!keywords || keywords.length === 0) {
    return skills.map((skill, i) => ({ name: skill, highlighted: i < 3 }));
  }
  
  return skills.map(skill => ({
    name: skill,
    highlighted: keywords.some(k => 
      skill.toLowerCase().includes(k.toLowerCase())
    )
  }));
}

function matchesKeywordSearch(
  job: Job,
  keywords: string[],
  config: SearchConfig
): boolean {
  if (!keywords || keywords.length === 0) return true;
  
  return keywords.some(keyword => {
    const lowerKeyword = keyword.toLowerCase();
    
    if (config.searchInTitle && job.title.toLowerCase().includes(lowerKeyword)) {
      return true;
    }
    
    if (config.searchInDescription && job.description.toLowerCase().includes(lowerKeyword)) {
      return true;
    }
    
    if (config.searchInSkills && job.skills.some(skill => skill.toLowerCase().includes(lowerKeyword))) {
      return true;
    }
    
    return false;
  });
}

function matchesExcludeKeywords(job: Job, excludeKeywords: string[]): boolean {
  if (!excludeKeywords || excludeKeywords.length === 0) return false;
  
  return excludeKeywords.some(keyword => {
    const lowerKeyword = keyword.toLowerCase();
    
    return job.title.toLowerCase().includes(lowerKeyword) ||
           job.description.toLowerCase().includes(lowerKeyword) ||
           job.skills.some(skill => skill.toLowerCase().includes(lowerKeyword));
  });
}

export function filterJob(
  job: Job,
  searchKeywords: string[],
  excludeKeywords: string[],
  config: SearchConfig,
  highlightEnabled: boolean = true
): FilterResult {
  const matchesSearch = matchesKeywordSearch(job, searchKeywords, config);
  const hasExcludeMatch = matchesExcludeKeywords(job, excludeKeywords);
  
  const result: FilterResult = {
    matches: matchesSearch && !hasExcludeMatch,
    hasExcludeMatch
  };
  
  if (highlightEnabled && searchKeywords.length > 0) {
    if (config.searchInTitle) {
      result.highlightedTitle = highlightText(job.title, searchKeywords);
    }
    
    if (config.searchInDescription) {
      result.highlightedDescription = [highlightText(job.description, searchKeywords)];
    }
    
    if (config.searchInSkills) {
      result.highlightedSkills = highlightSkills(job.skills, searchKeywords);
    }
  }
  
  return result;
}