import { API_CONFIG, API_HEADERS } from '../config/api';
import type { SavedFilter } from '../components/FilterStore';

interface ApiFilter {
    filter_id: string;
    filter_name: string;
    keywords: string[];
    exclude_keywords: string[];
    user_id: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    platforms?: string[];
    min_budget?: number;
    max_budget?: number;
    budget_type?: string;
    posted_within_hours?: number;
    client_rank?: string;
    client_payment_verified?: boolean;
    experience_level?: string[];
    hasNotifications?: boolean;
}

interface FilterResponse {
    filters: SavedFilter[];
    total: number;
}

interface SingleFilterResponse extends SavedFilter {}

interface CreateFilterRequest {
    user_id: string;
    filter_name: string;
    keywords?: string[];
    exclude_keywords?: string[];
    platforms?: string[];
    min_budget?: number;
    max_budget?: number;
    budget_type?: string;
    posted_within_hours?: number;
    client_payment_verified?: boolean;
    is_active?: boolean;
}

interface UpdateFilterRequest {
    user_id?: string;
    filter_name?: string;
    keywords?: string[];
    exclude_keywords?: string[];
    platforms?: string[];
    min_budget?: number;
    max_budget?: number;
    budget_type?: string;
    posted_within_hours?: number;
    client_payment_verified?: boolean;
    is_active?: boolean;
}

const mapApiToSavedFilter = (apiFilter: ApiFilter): SavedFilter => ({
    id: apiFilter.filter_id,
    name: apiFilter.filter_name,
    searchKeywords: apiFilter.keywords || [],
    excludeKeywords: apiFilter.exclude_keywords || [],
    status: apiFilter.is_active ? 'Active' : 'Paused',
    hasNotifications: apiFilter.hasNotifications ?? false,
    platforms: apiFilter.platforms,
    min_budget: apiFilter.min_budget,
    max_budget: apiFilter.max_budget,
    budget_type: apiFilter.budget_type,
    posted_within_hours: apiFilter.posted_within_hours,
    client_payment_verified: apiFilter.client_payment_verified,
});

const mapSavedFilterToApi = (filter: SavedFilter, userId: string): CreateFilterRequest => ({
    user_id: userId,
    filter_name: filter.name,
    keywords: filter.searchKeywords,
    exclude_keywords: filter.excludeKeywords,
    is_active: filter.status === 'Active',
    hasNotifications: filter.hasNotifications,
    platforms: filter.platforms,
    min_budget: filter.min_budget,
    max_budget: filter.max_budget,
    budget_type: filter.budget_type,
    posted_within_hours: filter.posted_within_hours,
    client_payment_verified: filter.client_payment_verified,
});

class FiltersApiError extends Error {
    constructor(
        message: string,
        public statusCode: number,
        public isRetryable: boolean = false
    ) {
        super(message);
        this.name = 'FiltersApiError';
    }
}

const handleResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        const retryableCodes = [500, 502, 503, 504];
        const isRetryable = retryableCodes.includes(response.status);
        
        let errorMessage = `API Error: ${response.status} ${response.statusText}`;
        try {
            const errorData = await response.json();
            if (errorData.detail) {
                errorMessage = errorData.detail;
            }
        } catch {
            // Ignore JSON parse errors
        }
        
        throw new FiltersApiError(
            errorMessage,
            response.status,
            isRetryable
        );
    }
    return response.json();
};

const getUserId = (): string => {
    return API_HEADERS['X-User-ID'] || '';
};

export const filtersApi = {
    async getFilters(limit: number = 100): Promise<FilterResponse> {
        const userId = getUserId();
        const params = new URLSearchParams({ 
            limit: String(limit),
            ...(userId && { user_id: userId })
        });
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FILTERS}?${params}`, {
            method: 'GET',
            headers: API_HEADERS,
        });
        const data = await handleResponse<{ filters: ApiFilter[]; total: number }>(response);
        return {
            filters: data.filters.map(mapApiToSavedFilter),
            total: data.total,
        };
    },

    async getFilterById(filterId: string): Promise<SingleFilterResponse> {
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FILTERS}${filterId}`, {
            method: 'GET',
            headers: API_HEADERS,
        });
        const data = await handleResponse<ApiFilter>(response);
        return mapApiToSavedFilter(data);
    },

    async createFilter(data: CreateFilterRequest): Promise<SingleFilterResponse> {
        if (!data.user_id) {
            data.user_id = getUserId();
        }
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FILTERS}`, {
            method: 'POST',
            headers: API_HEADERS,
            body: JSON.stringify(data),
        });
        const created = await handleResponse<ApiFilter>(response);
        return mapApiToSavedFilter(created);
    },

    async updateFilter(filterId: string, data: UpdateFilterRequest): Promise<SingleFilterResponse> {
        if (!data.user_id) {
            data.user_id = getUserId();
        }
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FILTERS}${filterId}`, {
            method: 'PUT',
            headers: API_HEADERS,
            body: JSON.stringify(data),
        });
        const updated = await handleResponse<ApiFilter>(response);
        return mapApiToSavedFilter(updated);
    },

    async deleteFilter(filterId: string): Promise<{ message: string }> {
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.FILTERS}${filterId}`, {
            method: 'DELETE',
            headers: API_HEADERS,
        });
        return handleResponse<{ message: string }>(response);
    },
};

export const retryWithBackoff = async <T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
): Promise<T> => {
    let lastError: Error;
    
    for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error as Error;
            
            if (error instanceof FiltersApiError && !error.isRetryable) {
                throw error;
            }
            
            if (attempt < maxRetries - 1) {
                const delay = baseDelay * Math.pow(2, attempt);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    throw lastError!;
};

export default filtersApi;
