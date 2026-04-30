import { API_CONFIG, API_HEADERS } from '../config/api.ts';

export interface GenerateInstructionsRequest {
    currentPrompt: string;
}

export interface GenerateInstructionsResponse {
    instructions: string;
}

export async function generateAIInstructions(
    req: GenerateInstructionsRequest,
    signal?: AbortSignal,
): Promise<GenerateInstructionsResponse> {
    console.log('[ai.ts] ==================== START ====================');
    console.log('[ai.ts] Proposal generation request received');
    console.log('[ai.ts] Full currentPrompt received:');
    console.log(req.currentPrompt);
    console.log('[ai.ts] ==================== END ====================');

    console.log('[ai.ts] ==================== API REQUEST ====================');
    
    // The currentPrompt from proposalApi already contains BOTH:
    // 1. The system instructions (template.aiPrompt + context + structure)
    // 2. The job details (title, budget, description)
    // We need to extract the system instructions part
    const parts = req.currentPrompt.split('## Template Structure:');
    const systemInstructions = parts[0] || req.currentPrompt;
    
    const requestBody = {
        currentPrompt: req.currentPrompt,
        systemPrompt: systemInstructions.trim()
    };
    
    console.log('[ai.ts] Sending request to backend:');
    console.log('[ai.ts] System Prompt (first 200 chars):', systemInstructions.substring(0, 200));
    console.log('[ai.ts] Endpoint:', `${API_CONFIG.BASE_URL}/ai/generate-instructions`);
    console.log('[ai.ts] Full request body:');
    console.log(JSON.stringify(requestBody, null, 2));
    console.log('[ai.ts] ==================== API CALL ====================');

    const response = await fetch(`${API_CONFIG.BASE_URL}/ai/generate-instructions`, {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify(requestBody),
        signal,
    });

    console.log('[ai.ts] Response status:', response.status);
    console.log('[ai.ts] Response ok:', response.ok);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('[ai.ts] API Error:', response.status, errorText);
        throw new Error(`AI API Error: ${response.status} - ${errorText}`);
    }

    console.log('[ai.ts] ==================== API RESPONSE ====================');
    const data = await response.json();
    console.log('[ai.ts] Full API response:');
    console.log(JSON.stringify(data, null, 2));    
    
    if (!data.instructions || !data.instructions.trim()) {
        console.error('[ai.ts] No instructions in response');
        throw new Error('No instructions generated from AI model');
    }

    console.log('[ai.ts] Generated instructions (first 200 chars):', data.instructions.substring(0, 200));
    console.log('[ai.ts] Instructions length:', data.instructions.length);
    console.log('[ai.ts] ==================== COMPLETE ====================');

    return { instructions: data.instructions.trim() };
}

export async function generateSystemInstructions(
    initialPrompt: string,
    signal?: AbortSignal,
): Promise<GenerateInstructionsResponse> {
    console.log('[ai.ts] ==================== SYSTEM INSTRUCTIONS GENERATION ====================');
    console.log('[ai.ts] Initial prompt received:', initialPrompt.substring(0, 200));

    const requestBody = {
        currentPrompt: `Instructions Enhancement Request:\n\n${initialPrompt}`,
        systemPrompt: `You are an expert at crafting AI system prompts for Upwork proposal writing. Enhance the following instructions to be more effective, detailed, and actionable. Return ONLY the enhanced instructions without any preamble or explanation.`
    };

    console.log('[ai.ts] Sending request to backend for instruction enhancement');
    console.log('[ai.ts] Endpoint:', `${API_CONFIG.BASE_URL}/ai/generate-instructions`);

    const response = await fetch(`${API_CONFIG.BASE_URL}/ai/generate-instructions`, {
        method: 'POST',
        headers: API_HEADERS,
        body: JSON.stringify(requestBody),
        signal,
    });

    console.log('[ai.ts] Response status:', response.status);

    if (!response.ok) {
        const errorText = await response.text();
        console.error('[ai.ts] API Error:', response.status, errorText);
        throw new Error(`AI API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('[ai.ts] Full API response:', JSON.stringify(data, null, 2));

    if (!data.instructions || !data.instructions.trim()) {
        console.error('[ai.ts] No instructions in response');
        throw new Error('No instructions generated from AI model');
    }

    console.log('[ai.ts] Enhanced instructions (first 200 chars):', data.instructions.substring(0, 200));
    console.log('[ai.ts] ==================== COMPLETE ====================');

    return { instructions: data.instructions.trim() };
}
