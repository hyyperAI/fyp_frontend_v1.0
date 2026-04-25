import { generateAIInstructions } from './ai';

export interface ProposalGenerationRequest {
    jobDetails: {
        title: string
        description: string
        budget: string
    }
    templateSettings: {
        aiInstructions: string
        modelId: string
        temperature: number
        additionalContext?: string
        templateStructureContent?: string
    }
}

export async function generateProposalFromAPI(
    req: ProposalGenerationRequest,
    signal?: AbortSignal
): Promise<string> {
    console.log('[proposalApi] ==================== START ====================');
    console.log('[proposalApi] Proposal generation started');
    
    console.log('[proposalApi] ==================== JOB DETAILS ====================');
    console.log('[proposalApi] Job Title:', req.jobDetails.title);
    console.log('[proposalApi] Job Budget:', req.jobDetails.budget);
    console.log('[proposalApi] Job Description length:', req.jobDetails.description.length, 'characters');
    console.log('[proposalApi] Job Description preview:', req.jobDetails.description.substring(0, 300));
    console.log('[proposalApi] Full Job Description:');
    console.log(req.jobDetails.description);
    console.log('[proposalApi] ==================== TEMPLATE DETAILS ====================');
    console.log('[proposalApi] AI Instructions (aiPrompt):', req.templateSettings.aiInstructions);
    console.log('[proposalApi] AI Instructions length:', req.templateSettings.aiInstructions.length, 'characters');
    console.log('[proposalApi] Model ID:', req.templateSettings.modelId);
    console.log('[proposalApi] Temperature:', req.templateSettings.temperature);
    console.log('[proposalApi] Additional Context:', req.templateSettings.additionalContext);
    console.log('[proposalApi] Template Structure Content:', req.templateSettings.templateStructureContent);

    console.log('[proposalApi] ==================== BUILDING PROMPTS ====================');

    const currentPrompt = `
Job Title: ${req.jobDetails.title}
Budget: ${req.jobDetails.budget}

Job Description:
${req.jobDetails.description}
    `.trim();

    console.log('[proposalApi] Built currentPrompt (job details):');
    console.log(currentPrompt);

    let systemPrompt = req.templateSettings.aiInstructions || 'You are an expert Upwork proposal writer.';

    if (req.templateSettings.additionalContext) {
        systemPrompt += `\n\n## About the Freelancer:\n\n${req.templateSettings.additionalContext}`;
        console.log('[proposalApi] Added additional context to systemPrompt');
    }

    if (req.templateSettings.templateStructureContent) {
        systemPrompt += `\n\n## Template Structure:\n${req.templateSettings.templateStructureContent}`;
        console.log('[proposalApi] Added template structure to systemPrompt');
    }

    console.log('[proposalApi] Final systemPrompt length:', systemPrompt.length, 'characters');
    console.log('[proposalApi] Final systemPrompt:');
    console.log(systemPrompt);

    console.log('[proposalApi] ==================== CALLING AI ====================');

    const result = await generateAIInstructions(
        { currentPrompt: `${systemPrompt}\n\n${currentPrompt}` },
        signal
    );

    console.log('[proposalApi] ==================== AI RESPONSE ====================');
    console.log('[proposalApi] AI response received!');
    console.log('[proposalApi] Instructions length:', result.instructions.length, 'characters');
    console.log('[proposalApi] Instructions preview:', result.instructions.substring(0, 300));

    if (!result.instructions || !result.instructions.trim()) {
        console.error('[proposalApi] No instructions from AI!');
        throw new Error('No proposal generated from AI');
    }

    console.log('[proposalApi] ==================== COMPLETE ====================');

    return result.instructions;
}
