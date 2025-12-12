
'use server';
/**
 * @fileOverview An AI agent that manages boosted posts to achieve performance goals.
 *
 * - manageBoost - A function that kicks off the boost management process.
 * - ManageBoostInput - The input type for the manageBoost function.
 * - ManageBoostOutput - The return type for the manageBoost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { doc, getDoc, runTransaction, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User } from '@/lib/data';

// Schemas
const ManageBoostInputSchema = z.object({
  postId: z.string().describe('The ID of the post to be boosted.'),
  userId: z.string().describe('The ID of the user boosting the post.'),
  targetReach: z.number().describe('The desired number of unique users to reach.'),
  budget: z.number().describe('The total budget for the boost in Diamonds.'),
  durationDays: z.number().describe('The number of days the campaign should run.'),
});
export type ManageBoostInput = z.infer<typeof ManageBoostInputSchema>;

const ManageBoostOutputSchema = z.object({
  success: z.boolean().describe('Whether the boost was successfully initiated.'),
  message: z.string().describe('A message describing the outcome.'),
  finalReach: z.number().optional().describe('The total reach achieved by the campaign.'),
  budgetSpent: z.number().optional().describe('The total budget spent.'),
  status: z.enum(['COMPLETED', 'BUDGET_EXCEEDED', 'FAILED', 'REJECTED']).optional().describe('The final status of the campaign.'),
  summary: z.string().optional().describe('A summary of the campaign\'s performance and the actions taken.'),
});
export type ManageBoostOutput = z.infer<typeof ManageBoostOutputSchema>;

// Mock data store for simulation
const campaignData: Record<string, { currentReach: number; budgetSpent: number; timeElapsed: number; targeting: any }> = {};


// --- Tools ---

const getPostPerformance = ai.defineTool(
  {
    name: 'getPostPerformance',
    description: 'Retrieves the current performance metrics for a boosted post campaign.',
    inputSchema: z.object({ postId: z.string() }),
    outputSchema: z.object({
      currentReach: z.number(),
      budgetSpent: z.number(),
      timeElapsed: z.number().describe('Time elapsed in days.'),
      engagementRate: z.number(),
    }),
  },
  async ({ postId }) => {
    // In a real app, this would fetch data from a database.
    // We simulate performance changes here.
    if (!campaignData[postId]) {
      campaignData[postId] = { currentReach: 0, budgetSpent: 0, timeElapsed: 0, targeting: { initial: true } };
    }
    
    const data = campaignData[postId];
    data.timeElapsed += 1;
    const spend = Math.random() * 5 + 5;
    data.budgetSpent += spend;

    // Simulate better performance if targeting is adjusted
    const performanceMultiplier = data.targeting.initial ? 0.8 : 1.5;
    data.currentReach += Math.floor((spend * (Math.random() * 100 + 50)) * performanceMultiplier);

    return {
      currentReach: data.currentReach,
      budgetSpent: data.budgetSpent,
      timeElapsed: data.timeElapsed,
      engagementRate: Math.random() * 0.1,
    };
  }
);

const analyzeAudienceSegments = ai.defineTool(
  {
    name: 'analyzeAudienceSegments',
    description: 'Analyzes which audience segments are responding best to the post.',
    inputSchema: z.object({ postId: z.string() }),
    outputSchema: z.object({
      highPerformingSegments: z.array(z.string()).describe('A list of audience segment identifiers that are performing well.'),
      lowPerformingSegments: z.array(z.string()).describe('A list of audience segment identifiers that are performing poorly.'),
    }),
  },
  async ({ postId }) => {
    // In a real app, this would query an analytics service.
    // We simulate some basic audience analysis.
    const allSegments = ['travel_enthusiasts', 'photographers', 'foodies', 'tech_geeks', 'fashion_lovers'];
    return {
      highPerformingSegments: [allSegments[Math.floor(Math.random() * allSegments.length)]],
      lowPerformingSegments: [allSegments[Math.floor(Math.random() * allSegments.length)]],
    };
  }
);

const adjustAdCampaign = ai.defineTool(
  {
    name: 'adjustAdCampaign',
    description: 'Adjusts the targeting parameters for a boosted post campaign.',
    inputSchema: z.object({
      postId: z.string(),
      newTargeting: z.object({
        includeSegments: z.array(z.string()).optional().describe('Audience segments to prioritize.'),
        excludeSegments: z.array(z.string()).optional().describe('Audience segments to de-prioritize.'),
        bidStrategy: z.enum(['focus_on_reach', 'focus_on_engagement']).optional().describe('The bidding strategy to use.'),
      }),
    }),
    outputSchema: z.object({ success: z.boolean(), message: z.string() }),
  },
  async ({ postId, newTargeting }) => {
    // In a real app, this would update your ad serving system.
    // We simulate updating the campaign data.
    if (!campaignData[postId]) return { success: false, message: 'Campaign not found.' };

    campaignData[postId].targeting = newTargeting;
    console.log(`[${postId}] Campaign adjusted:`, newTargeting);
    return { success: true, message: 'Campaign targeting updated successfully.' };
  }
);


// --- Main Flow ---

const campaignManagerPrompt = ai.definePrompt({
  name: 'campaignManagerPrompt',
  tools: [getPostPerformance, analyzeAudienceSegments, adjustAdCampaign],
  system: `You are an expert AI Ad Campaign Manager. Your goal is to manage a boosted post to achieve a specific target reach within a set duration and budget.
  
  You will work in a loop that simulates day-by-day campaign management. In each loop/day:
  1.  **Check Performance**: Use the \`getPostPerformance\` tool to get the latest stats.
  2.  **Analyze Progress**: Compare the \`currentReach\` against the \`targetReach\` and consider the \`timeElapsed\` and \`budgetSpent\`. Determine if the campaign is on track, ahead, or behind schedule.
  3.  **Take Action**:
      - If the campaign is behind schedule, use \`analyzeAudienceSegments\` to find out what's working and what's not. Then, use \`adjustAdCampaign\` to optimize targeting. Focus the budget on high-performing segments and exclude low-performing ones.
      - If the campaign is on track or ahead of schedule, you can choose to continue without changes or make minor adjustments to explore new audience pockets.
      - You must not exceed the total budget.
      
  After the loop finishes (duration is reached), provide a final summary of the campaign's performance and the key actions you took.
  `,
});

const manageBoostFlow = ai.defineFlow(
  {
    name: 'manageBoostFlow',
    inputSchema: ManageBoostInputSchema,
    outputSchema: ManageBoostOutputSchema,
  },
  async (input) => {
    
    // 1. Securely deduct payment
    try {
        const paymentResult = await runTransaction(db, async (transaction) => {
            const userRef = doc(db, 'users', input.userId);
            const userSnap = await transaction.get(userRef);

            if (!userSnap.exists()) {
                throw new Error("User not found");
            }
            
            const userData = userSnap.data() as User;
            const currentBalance = userData.diamonds || 0;

            if (currentBalance < input.budget) {
                return { success: false, message: "Insufficient Diamonds for this boost budget." };
            }
            
            const newBalance = currentBalance - input.budget;
            transaction.update(userRef, { diamonds: newBalance });
            return { success: true, message: "Payment successful." };
        });

        if (!paymentResult.success) {
            return { success: false, message: paymentResult.message, status: 'REJECTED' };
        }
        
    } catch (error: any) {
        console.error("Boost payment failed:", error);
        return { success: false, message: error.message || 'An error occurred during payment.', status: 'FAILED' };
    }

    // 2. Set the post as boosted
    try {
        const postRef = doc(db, 'posts', input.postId);
        await updateDoc(postRef, { isBoosted: true });
    } catch (error: any) {
        console.error("Failed to update post status:", error);
        // Note: At this point, payment was taken. A real app would need a refund/reconciliation process.
        return { success: false, message: "Payment was processed, but failed to update post status.", status: 'FAILED' };
    }

    // 3. Reset mock data for this run & run the AI simulation
    delete campaignData[input.postId];
    let history: any[] = [];
    
    // Simulate the daily check-and-adjust loop
    for (let day = 0; day < input.durationDays; day++) {
        const response = await campaignManagerPrompt(
            {
                postId: input.postId,
                targetReach: input.targetReach,
                budget: input.budget,
                durationDays: input.durationDays,
                day: day + 1,
            },
            { history }
        );
        history.push(response);
    }
    
    const finalPerformance = campaignData[input.postId];
    
    const summaryText = history
      .map(r => r.output?.content?.[0]?.text)
      .filter(Boolean)
      .join('\n');

    return {
        success: true,
        message: 'Boost campaign simulation completed.',
        finalReach: finalPerformance.currentReach,
        budgetSpent: finalPerformance.budgetSpent,
        status: finalPerformance.currentReach >= input.targetReach ? 'COMPLETED' : 'FAILED',
        summary: summaryText,
    };
  }
);

// --- Exported Function ---

export async function manageBoost(input: ManageBoostInput): Promise<ManageBoostOutput> {
  return manageBoostFlow(input);
}
