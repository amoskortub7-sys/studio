
'use server';
/**
 * @fileOverview AI flows for generating and managing post boosts.
 */

import { groq } from '@/ai/groq';
import { z } from 'zod';
import { databases, ID, DATABASE_ID, USERS_COLLECTION_ID, BOOST_CAMPAIGNS_COLLECTION_ID } from '@/lib/appwrite';
import type { User } from '@/lib/data';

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

const systemPrompt = `You are a social media marketing expert for a platform called VIMore. Your task is to generate a concise, strategic boost plan based on the user's post and goals.
Your response MUST be ONLY a valid JSON object that conforms to the following Zod schema: 
${JSON.stringify(GenerateBoostPlanOutputSchema.shape)}
Do not include any text before or after the JSON object.

Based on the user's input, provide the following:
1.  **Target Audience:** A brief but specific description of the audience to target.
2.  **Predicted Outcome:** A realistic, quantifiable prediction for the chosen goal.
3.  **Creative Suggestion:** One single, actionable tip to improve the post's content to better achieve the goal.`;


export async function generateBoostPlan(input: GenerateBoostPlanInput): Promise<GenerateBoostPlanOutput> {
  const userPrompt = `
Analyze the following information:
- Content Type: ${input.contentType}
- Post Content: "${input.postContent}"
- Goal: ${input.goal}
- Budget: ${input.budget} diamonds
- Duration: ${input.duration} days
`;

    const aiResponse = await groq.chat.completions.create({
        model: 'llama3-8b-8192',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
    });
    
    const jsonString = aiResponse.choices[0].message.content;
    return GenerateBoostPlanOutputSchema.parse(JSON.parse(jsonString!));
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

  try {
    const userDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, userId);
    
    const currentDiamonds = (userDoc.diamonds as number) || 0;
    if (currentDiamonds < budget) {
      throw new Error("Insufficient diamonds to launch campaign.");
    }

    const newBalance = currentDiamonds - budget;
    
    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, { diamonds: newBalance });

    await databases.createDocument(DATABASE_ID, BOOST_CAMPAIGNS_COLLECTION_ID, ID.unique(), {
        userId,
        postId,
        budget,
        duration,
        goal,
        status: 'active',
        createdAt: new Date().toISOString(),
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
