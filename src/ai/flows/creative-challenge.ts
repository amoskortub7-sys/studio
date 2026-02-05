'use server';
/**
 * @fileOverview A flow to generate creative challenges for content creators.
 *
 * - generateCreativeChallenge - A function that generates a challenge.
 * - GenerateCreativeChallengeInput - The input type for the generateCreativeChallenge function.
 * - GenerateCreativeChallengeOutput - The return type for the generateCreativeChallenge function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCreativeChallengeInputSchema = z.object({
  interests: z.string().describe('A comma-separated list of the creator\'s interests (e.g., cooking, photography, comedy).'),
});
export type GenerateCreativeChallengeInput = z.infer<typeof GenerateCreativeChallengeInputSchema>;

const GenerateCreativeChallengeOutputSchema = z.object({
  challenge: z.string().describe('A unique and engaging creative challenge for a content creator.'),
});
export type GenerateCreativeChallengeOutput = z.infer<typeof GenerateCreativeChallengeOutputSchema>;


export async function generateCreativeChallenge(input: GenerateCreativeChallengeInput): Promise<GenerateCreativeChallengeOutput> {
  return generateCreativeChallengeFlow(input);
}


const prompt = ai.definePrompt({
    name: 'creativeChallengePrompt',
    model: 'together/mistralai/Mixtral-8x7B-Instruct-v0.1',
    input: { schema: GenerateCreativeChallengeInputSchema },
    output: { schema: GenerateCreativeChallengeOutputSchema },
    prompt: `You are a creative coach for social media content creators. 
    
    Based on the following user interests, generate a single, fun, and specific creative challenge to inspire their next video or post. The challenge should be short and actionable.

    User Interests: {{{interests}}}
    
    Example challenges:
    - "Create a 15-second video that tells a story without any dialogue."
    - "If your pet had a cooking show, what would be its signature dish? Show us."
    - "Turn a mundane daily task into an epic movie trailer."
    - "Explain a complex topic from your field of interest in under 30 seconds."
    
    Generate a new, unique challenge.`,
});


const generateCreativeChallengeFlow = ai.defineFlow(
  {
    name: 'generateCreativeChallengeFlow',
    inputSchema: GenerateCreativeChallengeInputSchema,
    outputSchema: GenerateCreativeChallengeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
