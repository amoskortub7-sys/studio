
'use server';

/**
 * @fileOverview A flow to generate post suggestions based on user interests.
 *
 * - generatePostSuggestions - A function that generates post suggestions.
 * - GeneratePostSuggestionsInput - The input type for the function.
 * - GeneratePostSuggestionsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---

const GeneratePostSuggestionsInputSchema = z.object({
  userBio: z.string().describe("The user's profile biography."),
  recentPostTopics: z.array(z.string()).describe('A list of topics from recent posts by the user.'),
});
export type GeneratePostSuggestionsInput = z.infer<typeof GeneratePostSuggestionsInputSchema>;

const GeneratePostSuggestionsOutputSchema = z.object({
  suggestions: z.array(z.string()).describe('A list of 3-5 creative and relevant post suggestions.'),
});
export type GeneratePostSuggestionsOutput = z.infer<typeof GeneratePostSuggestionsOutputSchema>;

// --- Prompt ---

const suggestionsPrompt = ai.definePrompt({
  name: 'generatePostSuggestionsPrompt',
  input: { schema: GeneratePostSuggestionsInputSchema },
  output: { schema: GeneratePostSuggestionsOutputSchema },
  prompt: `You are a creative assistant for a social media platform. Based on the user's bio and recent post topics, generate a list of 3 to 5 engaging post ideas. The ideas should be fresh, relevant, and encourage interaction.

User's Bio:
{{{userBio}}}

Recent Topics:
{{#each recentPostTopics}}
- {{{this}}}
{{/each}}
`,
});

// --- Flow ---

const generatePostSuggestionsFlow = ai.defineFlow(
  {
    name: 'generatePostSuggestionsFlow',
    inputSchema: GeneratePostSuggestionsInputSchema,
    outputSchema: GeneratePostSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await suggestionsPrompt(input);
    return output!;
  }
);

// --- Exported Function ---

export async function generatePostSuggestions(input: GeneratePostSuggestionsInput): Promise<GeneratePostSuggestionsOutput> {
  return generatePostSuggestionsFlow(input);
}
