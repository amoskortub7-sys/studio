'use server';
/**
 * @fileOverview AI flows for generating and managing post boosts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// --- Plan Generation Flow ---

const GenerateBoostPlanInputSchema = z.object({
  postContent: z.string().describe("The text content of the post to be boosted."),
  goal: z.enum(['reach', 'engagement', 'followers', 'streams', 'sound-usage', 'views']).describe("The primary goal of the boost campaign."),
  budget: z.number().describe("The budget for the campaign in diamonds."),
  duration: z.number().describe("The duration of the campaign in days."),
  contentType: z.enum(['post', 'music', 'video']).describe("The type of content being boosted."),
});

const GenerateBoostPlanOutputSchema = z.object({
  targetAudience: z.string().describe("A description of the ideal target audience for this boost."),
  predictedOutcome: z.string().describe("A prediction of the likely outcome of the campaign (e.g., '~250 new followers')."),
  creativeSuggestion: z.string().describe("One actionable suggestion to improve the post's creative content for better performance."),
});

export type GenerateBoostPlanInput = z.infer<typeof GenerateBoostPlanInputSchema>;
export type GenerateBoostPlanOutput = z.infer<typeof GenerateBoostPlanOutputSchema>;


const boostStrategyPrompt = ai.definePrompt({
  name: 'generateBoostPlanPrompt',
  input: { schema: GenerateBoostPlanInputSchema },
  output: { schema: GenerateBoostPlanOutputSchema },
  prompt: `You are a social media marketing expert for a platform called VIMore. Your task is to generate a concise, strategic boost plan based on the user's post and goals.

Analyze the following information:
- Content Type: {{{contentType}}}
- Post Content: "{{{postContent}}}"
- Goal: {{{goal}}}
- Budget: {{{budget}}} diamonds
- Duration: {{{duration}}} days

Based on this, provide the following:
1.  **Target Audience:** A brief but specific description of the audience to target.
2.  **Predicted Outcome:** A realistic, quantifiable prediction for the chosen goal.
3.  **Creative Suggestion:** One single, actionable tip to improve the post's content to better achieve the goal.`,
});

const generateBoostPlanFlow = ai.defineFlow(
  {
    name: 'generateBoostPlanFlow',
    inputSchema: GenerateBoostPlanInputSchema,
    outputSchema: GenerateBoostPlanOutputSchema,
  },
  async (input) => {
    const { output } = await boostStrategyPrompt(input);
    return output!;
  }
);

export async function generateBoostPlan(input: GenerateBoostPlanInput): Promise<GenerateBoostPlanOutput> {
  return generateBoostPlanFlow(input);
}


// --- Campaign Launch (Mock) ---

export type ManageBoostInput = {
    userId: string;
    postId: string;
    budget: number;
    postContent: string;
    goal: 'reach' | 'engagement' | 'followers' | 'streams' | 'sound-usage' | 'views';
}

export type ManageBoostOutput = {
    success: boolean;
    message: string;
}

export async function manageBoost(input: ManageBoostInput): Promise<ManageBoostOutput> {
  console.log("(Mock) Launching boost campaign with input:", input);
  
  // Simulate AI processing and success
  await new Promise(resolve => setTimeout(resolve, 1500));

  return {
    success: true,
    message: "Boost campaign launched successfully.",
  };
}
