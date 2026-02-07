
'use server';
/**
 * @fileOverview A flow to generate adaptive weekly challenges for content creators.
 *
 * - generateWeeklyChallenges - A function that generates challenges based on performance.
 * - GenerateWeeklyChallengesInput - The input type for the function.
 * - GenerateWeeklyChallengesOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---
const GenerateWeeklyChallengesInputSchema = z.object({
  performanceSummary: z.string().describe('A summary of the user\'s performance last week, e.g., "Posted 2 videos, gained 50 followers."'),
});
export type GenerateWeeklyChallengesInput = z.infer<typeof GenerateWeeklyChallengesInputSchema>;

const GenerateWeeklyChallengesOutputSchema = z.object({
  challenges: z.array(z.string()).describe('A list of 4 weekly challenges, tailored to the user\'s performance.'),
});
export type GenerateWeeklyChallengesOutput = z.infer<typeof GenerateWeeklyChallengesOutputSchema>;

// --- Prompt ---
const weeklyChallengePrompt = ai.definePrompt({
  name: 'weeklyChallengePrompt',
  input: { schema: GenerateWeeklyChallengesInputSchema },
  output: { schema: GenerateWeeklyChallengesOutputSchema },
  prompt: `You are a social media coach. Based on the user's performance last week, create a list of 4 actionable and encouraging challenges for them to complete this week. The challenges should be slightly more difficult than what they achieved last week to encourage growth.

Last week's performance:
{{{performanceSummary}}}

Generate 4 new challenges for this week.
`,
});

// --- Flow ---
const generateWeeklyChallengesFlow = ai.defineFlow(
  {
    name: 'generateWeeklyChallengesFlow',
    inputSchema: GenerateWeeklyChallengesInputSchema,
    outputSchema: GenerateWeeklyChallengesOutputSchema,
  },
  async (input) => {
    const { output } = await weeklyChallengePrompt(input);
    return output!;
  }
);

// --- Exported Function ---
export async function generateWeeklyChallenges(input: GenerateWeeklyChallengesInput): Promise<GenerateWeeklyChallengesOutput> {
  return generateWeeklyChallengesFlow(input);
}
