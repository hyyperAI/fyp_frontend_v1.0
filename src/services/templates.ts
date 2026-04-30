import { API_CONFIG, API_HEADERS } from '../config/api';
import type { ProposalTemplate } from '../components/TemplateStore';

interface ApiProposal {
    proposal_id: string;
    user_id: string;
    proposal_name: string;
    title: string;
    instructions: string;
    context: string;
    template: boolean;
    ai_model: string;
    hourly_rate: number;
    fixed_rate: number;
    created_at: string;
}

interface ProposalListResponse {
    proposals: ApiProposal[];
    total: number;
}

interface CreateProposalRequest {
    user_id: string;
    proposal_name: string;
    title: string;
    instructions?: string;
    context?: string;
    template?: boolean;
    ai_model?: string;
    hourly_rate?: number;
    fixed_rate?: number;
}

interface UpdateProposalRequest {
    proposal_name?: string;
    title?: string;
    instructions?: string;
    context?: string;
    template?: boolean;
    ai_model?: string;
    hourly_rate?: number;
    fixed_rate?: number;
}

const USER_ID = '550e8400-e29b-41d4-a716-446655440000';

const mapApiToProposalTemplate = (api: ApiProposal): ProposalTemplate => {
    return {
        id: api.proposal_id,
        title: api.title,
        createdBy: api.user_id,
        createdAt: api.created_at,
        updatedAt: api.created_at,
        
        // Proposal Sender (not in API, stored locally)
        selectedProfileId: null,
        profileName: null,
        profileSubtitle: null,
        
        // Job Filter (not in API, stored locally)
        selectedFilterId: null,
        filterName: 'Untitled',
        
        // Job Terms - Hourly
        hourlyRate: String(api.hourly_rate || ''),
        rateIncreaseFrequency: 'Never',
        
        // Job Terms - Fixed
        priceMode: 'fixed',
        projectPrice: String(api.fixed_rate || ''),
        useHigherOfBoth: false,
        minBudget: '',
        bidPercentage: '100',
        
        // AI Writer
        aiPrompt: api.instructions || '',
        hasAIInstructions: !!api.instructions,
        clientQuestionsEnabled: false,
        clientQuestionsPrompt: '',
        targetedAnswers: [],
        additionalContextEnabled: !!(api.context?.trim()),
        additionalContext: api.context || '',
        templateStructureContent: api.template || '',
        templateStructureEnabled: !!(api.template?.trim()),
        abTestingEnabled: false,
        
        // AI Settings
        selectedModelId: api.ai_model || 'gpt-4',
        selectedModelName: api.ai_model || 'GPT-4',
        temperature: 0.7,
    };
};

const mapProposalTemplateToApiCreate = (template: ProposalTemplate): CreateProposalRequest => {
    return {
        user_id: USER_ID,
        proposal_name: template.title,
        title: template.title,
        instructions: template.aiPrompt,
        context: template.additionalContext,
        template: template.templateStructureContent, // Send content, not boolean
        ai_model: template.selectedModelId,
        hourly_rate: Number(template.hourlyRate) || 0,
        fixed_rate: Number(template.projectPrice) || 0,
    };
};

const mapProposalTemplateToApiUpdate = (template: ProposalTemplate): UpdateProposalRequest => {
    return {
        proposal_name: template.title,
        title: template.title,
        instructions: template.aiPrompt,
        context: template.additionalContext,
        template: template.templateStructureContent, // Send content, not boolean
        ai_model: template.selectedModelId,
        hourly_rate: Number(template.hourlyRate) || 0,
        fixed_rate: Number(template.projectPrice) || 0,
    };
};

export class TemplatesApiError extends Error {
    constructor(
        message: string,
        public statusCode: number,
        public isRetryable: boolean = false
    ) {
        super(message);
        this.name = 'TemplatesApiError';
    }
}

const handleResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        const retryableCodes = [500, 502, 503, 504];
        const isRetryable = retryableCodes.includes(response.status);
        
        throw new TemplatesApiError(
            `API Error: ${response.status} ${response.statusText}`,
            response.status,
            isRetryable
        );
    }
    return response.json();
};

export const templatesApi = {
    async getTemplates(): Promise<ProposalTemplate[]> {
        const params = new URLSearchParams({
            user_id: USER_ID,
        });
        
        const url = `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROPOSALS}?${params}`;
        console.log('[templatesApi] GET request URL:', url);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: API_HEADERS,
        });
        
        const data = await handleResponse<ProposalListResponse>(response);
        console.log('[templatesApi] Raw API response - proposals count:', data.proposals?.length);
        console.log('[templatesApi] Raw API response - total:', data.total);
        console.log('[templatesApi] Raw API response - proposals:', JSON.stringify(data.proposals, null, 2));
        
        return data.proposals.map(mapApiToProposalTemplate);
    },

    async getTemplateById(proposalId: string): Promise<ProposalTemplate> {
        const response = await fetch(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROPOSALS}${proposalId}`,
            {
                method: 'GET',
                headers: API_HEADERS,
            }
        );
        
        const data = await handleResponse<ApiProposal>(response);
        return mapApiToProposalTemplate(data);
    },

    async createTemplate(template: ProposalTemplate): Promise<ProposalTemplate> {
        const response = await fetch(`${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROPOSALS}`, {
            method: 'POST',
            headers: API_HEADERS,
            body: JSON.stringify(mapProposalTemplateToApiCreate(template)),
        });
        
        const data = await handleResponse<ApiProposal>(response);
        return mapApiToProposalTemplate(data);
    },

    async updateTemplate(proposalId: string, template: ProposalTemplate): Promise<ProposalTemplate> {
        const response = await fetch(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROPOSALS}${proposalId}`,
            {
                method: 'PUT',
                headers: API_HEADERS,
                body: JSON.stringify(mapProposalTemplateToApiUpdate(template)),
            }
        );
        
        const data = await handleResponse<ApiProposal>(response);
        return mapApiToProposalTemplate(data);
    },

    async deleteTemplate(proposalId: string): Promise<void> {
        const response = await fetch(
            `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROPOSALS}${proposalId}`,
            {
                method: 'DELETE',
                headers: API_HEADERS,
            }
        );
        
        if (!response.ok) {
            const retryableCodes = [500, 502, 503, 504];
            const isRetryable = retryableCodes.includes(response.status);
            
            throw new TemplatesApiError(
                `API Error: ${response.status} ${response.statusText}`,
                response.status,
                isRetryable
            );
        }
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
            
            if (error instanceof TemplatesApiError && !error.isRetryable) {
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

export default templatesApi;