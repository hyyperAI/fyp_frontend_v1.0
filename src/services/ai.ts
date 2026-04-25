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
    const requestBody = {
        currentPrompt: req.currentPrompt,
        systemPrompt: 'You are an expert Upwork proposal writer AI. Generate compelling, personalized proposals.'
    };
    console.log('[ai.ts] Sending request to backend:');
    console.log(JSON.stringify(requestBody, null, 2));
    console.log('[ai.ts] Endpoint: http://localhost:8000/ai/generate-instructions');
    console.log('[ai.ts] ==================== API CALL ====================');

    const response = await fetch('http://localhost:8000/ai/generate-instructions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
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
