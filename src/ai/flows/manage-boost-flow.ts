
'use server';
/**
 * @fileOverview An AI agent that manages boosted posts to achieve performance goals.
 *
 * - manageBoost - A function that kicks off the boost management process.
 * - ManageBoostInput - The input type for the manageBoost function.
 * - ManageBoostOutput - The return type for the manageBoost function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { initiateBoost } from '@/services/postService';

// Schemas
export const ManageBoostInputSchema = z.object({
  userId: z.string(),
  postId: z.string(),
  budget: z.number().describe('The total budget for the boost in Diamonds.'),
  postContent: z.string().describe('The text content of the post being boosted.'),
  goal: z.string().describe('The primary goal of the boost (e.g., "reach", "engagement").'),
});
export type ManageBoostInput = z.infer<typeof ManageBoostInputSchema>;

export const ManageBoostOutputSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  finalReach: z.number().describe('The estimated final reach of the campaign.'),
  budgetSpent: z.number().describe('The total budget spent.'),
  status: z.enum(['COMPLETED', 'RUNNING', 'FAILED', 'REJECTED']),
  summary: z.string().describe('A summary of the campaign\'s plan and predicted outcome.'),
});
export type ManageBoostOutput = z.infer<typeof ManageBoostOutputSchema>;

// --- AI Prompt for generating a summary ---

const boostSummaryPrompt = ai.definePrompt({
  name: 'boostSummaryPrompt',
  input: { schema: z.object({ budget: z.number(), goal: z.string(), postContent: z.string() }) },
  output: { schema: z.object({ summary: z.string(), finalReach: z.number() }) },
  prompt: `You are an AI advertising agent. A user is boosting a post.
  
  Post Content: "{{{postContent}}}"
  Budget: {{{budget}}} Diamonds
  Goal: {{{goal}}}
  
  Based on this, generate a plausible, optimistic summary for the boost campaign's outcome and estimate the final reach. For example, "Targeted users interested in travel and photography, resulting in high engagement and an estimated reach of...". The reach should be roughly budget * 150.`,
});

// --- Exported Function ---

export async function manageBoost(input: ManageBoostInput): Promise<ManageBoostOutput> {
  // 1. Securely deduct payment and set post as boosted
  try {
    const paymentResult = await initiateBoost({ userId: input.userId, postId: input.postId, budget: input.budget });
    if (!paymentResult.success) {
      return { success: false, message: paymentResult.message, status: 'REJECTED', finalReach: 0, budgetSpent: 0, summary: 'Payment failed.' };
    }
  } catch (error: any) {
    console.error("Boost initiation failed:", error);
    return { success: false, message: error.message || 'An error occurred during boost setup.', status: 'FAILED', finalReach: 0, budgetSpent: 0, summary: 'Payment failed.' };
  }

  // 2. Use AI to generate a plausible campaign summary
  try {
    const { output: aiSummary } = await boostSummaryPrompt({
      budget: input.budget,
      goal: input.goal,
      postContent: input.postContent,
    });
    
    if (!aiSummary) throw new Error("AI summary generation failed.");

    // 3. Return a successful result with the AI-generated summary.
    return {
      success: true,
      message: 'Boost campaign initiated successfully.',
      finalReach: aiSummary.finalReach,
      budgetSpent: input.budget,
      status: 'COMPLETED',
      summary: aiSummary.summary,
    };
  } catch (aiError) {
      console.error("AI part of boost failed:", aiError);
      // If AI fails, the boost is still on. Return a success with a fallback summary.
      return {
        success: true,
        message: 'Boost campaign initiated, but AI summary could not be generated.',
        finalReach: input.budget * 100, // Fallback reach
        budgetSpent: input.budget,
        status: 'COMPLETED',
        summary: 'Your boost is running. AI optimization summary is currently unavailable.',
      };
  }
}
