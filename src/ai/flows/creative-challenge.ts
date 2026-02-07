
'use server';
/**
 * @fileOverview A flow to generate creative challenges for content creators.
 *
 * - generateCreativeChallenge - A function that generates a challenge.
 * - GenerateCreativeChallengeInput - The input type for the generateCreativeChallenge function.
 * - GenerateCreativeChallengeOutput - The return type for the generateCreativeChallenge function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---

const GenerateCreativeChallengeInputSchema = z.object({
  topic: z.string().optional().describe('An optional topic for the challenge, like "food", "travel", or "comedy".'),
});
export type GenerateCreativeChallengeInput = z.infer<typeof GenerateCreativeChallengeInputSchema>;

const GenerateCreativeChallengeOutputSchema = z.object({
  challenge: z.string().describe('A single, creative challenge for a social media content creator.'),
});
export type GenerateCreativeChallengeOutput = z.infer<typeof GenerateCreativeChallengeOutputSchema>;

// --- Prompt ---

const challengePrompt = ai.definePrompt({
  name: 'creativeChallengePrompt',
  input: { schema: GenerateCreativeChallengeInputSchema },
  output: { schema: GenerateCreativeChallengeOutputSchema },
  prompt: `Generate a short, fun, and creative challenge for a social media user.
{{#if topic}}
The challenge should be related to the topic of: {{{topic}}}.
{{else}}
The challenge can be about any topic.
{{/if}}
Make it specific and actionable. For example: "Create a 15-second video that tells a story without dialogue." or "Share a photo of your favorite place, but only show the color blue."`,
});

// --- Flow ---

const generateCreativeChallengeFlow = ai.defineFlow(
  {
    name: 'generateCreativeChallengeFlow',
    inputSchema: GenerateCreativeChallengeInputSchema,
    outputSchema: GenerateCreativeChallengeOutputSchema,
  },
  async (input) => {
    const { output } = await challengePrompt(input);
    return output!;
  }
);

// --- Exported Function ---
export async function generateCreativeChallenge(input: GenerateCreativeChallengeInput): Promise<GenerateCreativeChallengeOutput> {
  return generateCreativeChallengeFlow(input);
}
