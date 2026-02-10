
'use server';
/**
 * @fileOverview AI flows for generating and managing post boosts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, runTransaction, collection, addDoc, serverTimestamp, increment } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { logApiUsage } from '@/services/usageLogService';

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
    await logApiUsage('googleAI_text');
    const { output } = await boostStrategyPrompt(input);
    return output!;
  }
);

export async function generateBoostPlan(input: GenerateBoostPlanInput): Promise<GenerateBoostPlanOutput> {
  return generateBoostPlanFlow(input);
}


// --- Campaign Launch (Real) ---

export type ManageBoostInput = {
    userId: string;
    postId: string;
    budget: number;
    duration: number;
    goal: 'reach' | 'engagement' | 'followers' | 'streams' | 'sound-usage' | 'views';
}

export type ManageBoostOutput = {
    success: boolean;
    message: string;
    newBalance?: number;
}

export async function manageBoost(input: ManageBoostInput): Promise<ManageBoostOutput> {
  const { userId, postId, budget, duration, goal } = input;
  const userRef = doc(db, 'users', userId);
  const campaignsCollectionRef = collection(db, 'boostCampaigns');

  try {
    let newBalance = 0;
    await runTransaction(db, async (transaction) => {
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) {
        throw new Error("User not found.");
      }

      const userData = userDoc.data() as User;
      if ((userData.diamonds || 0) < budget) {
        throw new Error("Insufficient diamonds to launch campaign.");
      }
      
      // 1. Debit diamonds from user
      transaction.update(userRef, { diamonds: increment(-budget) });

      newBalance = (userData.diamonds || 0) - budget;

      // 2. Create campaign document
      const newCampaignRef = doc(campaignsCollectionRef);
      transaction.set(newCampaignRef, {
          userId,
          postId,
          budget,
          duration,
          goal,
          status: 'active',
          createdAt: serverTimestamp(),
      });
    });

    return {
      success: true,
      message: "Boost campaign launched successfully!",
      newBalance,
    };

  } catch (error: any) {
    console.error("Failed to launch boost campaign:", error);
    return {
      success: false,
      message: error.message || "An unexpected error occurred while launching the campaign.",
    };
  }
}
