'use server';
/**
 * @fileOverview A flow to generate creative challenges for content creators.
 *
 * - generateCreativeChallenge - A function that generates a challenge.
 * - GenerateCreativeChallengeInput - The input type for the generateCreativeChallenge function.
 * - GenerateCreativeChallengeOutput - The return type for the generateCreativeChallenge function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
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
  console.warn("AI feature 'generateCreativeChallenge' is temporarily disabled.");
  return { challenge: "Create a 15-second video that tells a story without any dialogue." };
}
