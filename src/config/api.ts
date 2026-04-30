export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://159.65.225.228:8000',
  AI_BASE_URL: import.meta.env.VITE_AI_API_BASE_URL || 'http://localhost:8000',
  TIMEOUT: 30000,
  ENDPOINTS: {
    JOBS: '/jobs/',
    JOBS_RECENT: '/jobs/recent',
    FILTERS: '/filters/',
    PROPOSALS: '/proposals/',
    USERS: '/users/',
    MATCHING_TRIGGER: '/matching/trigger',
    MATCHING_RESULTS: (filterId: string) => `/matching/results/${filterId}`,
    AI_GENERATE_INSTRUCTIONS: '/ai/generate-instructions',
  },
};

export const API_HEADERS = {
  'Content-Type': 'application/json',
  'X-User-ID': '550e8400-e29b-41d4-a716-446655440000',
};