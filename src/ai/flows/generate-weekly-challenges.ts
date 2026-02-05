'use server';
/**
 * @fileOverview A flow to generate adaptive weekly challenges for content creators.
 *
 * - generateWeeklyChallenges - A function that generates challenges based on performance.
 * - GenerateWeeklyChallengesInput - The input type for the function.
 * - GenerateWeeklyChallengesOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateWeeklyChallengesInputSchema = z.object({
  performanceTier: z.string().describe("The creator's current performance tier (e.g., 'Newbie', 'Growing', 'Pro')."),
  weekSeed: z.string().describe("A unique seed for the week (e.g., '2024-W28') to ensure challenge consistency for the entire week."),
});
export type GenerateWeeklyChallengesInput = z.infer<typeof GenerateWeeklyChallengesInputSchema>;

const GenerateWeeklyChallengesOutputSchema = z.object({
  challenges: z.array(z.string()).describe('A list of 3-5 unique and engaging weekly challenges for a content creator.'),
});
export type GenerateWeeklyChallengesOutput = z.infer<typeof GenerateWeeklyChallengesOutputSchema>;


export async function generateWeeklyChallenges(input: GenerateWeeklyChallengesInput): Promise<GenerateWeeklyChallengesOutput> {
  return generateWeeklyChallengesFlow(input);
}


const prompt = ai.definePrompt({
    name: 'generateWeeklyChallengesPrompt',
    model: 'together/mistralai/Mixtral-8x7B-Instruct-v0.1',
    input: { schema: GenerateWeeklyChallengesInputSchema },
    output: { schema: GenerateWeeklyChallengesOutputSchema },
    prompt: `You are a growth coach for social media content creators. 
    
    Your task is to generate a list of 4 weekly challenges to help a creator grow. The difficulty of these challenges should be tailored to their current performance tier.
    Use the provided weekSeed to ensure the generated challenges are the same for the entire week, but different from other weeks.

    Creator's Performance Tier: {{{performanceTier}}}
    Week Seed: {{{weekSeed}}}
    
    Here are some difficulty guidelines:
    - Newbie: Focus on fundamentals. Simple, low-barrier tasks like "Post one video this week" or "Try out a trending filter."
    - Growing: Encourage consistency and exploration. Tasks like "Post 3 times this week," "Collaborate with a creator of similar size," or "Respond to 10 comments on your posts."
    - Pro: Push for strategic growth and engagement. Tasks like "Go live for at least 15 minutes," "Create a 3-part video series," or "Launch a poll to ask your audience what they want to see."
    
    Generate 4 new, unique, and actionable challenges based on the creator's tier and the unique week seed.`,
});


const generateWeeklyChallengesFlow = ai.defineFlow(
  {
    name: 'generateWeeklyChallengesFlow',
    inputSchema: GenerateWeeklyChallengesInputSchema,
    outputSchema: GenerateWeeklyChallengesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
