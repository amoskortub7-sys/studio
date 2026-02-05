
'use server';

/**
 * @fileOverview A flow to generate post suggestions based on trending news or user interests.
 *
 * - generatePostSuggestions - A function that generates post suggestions.
 * - GeneratePostSuggestionsInput - The input type for the generatePostSuggestions function.
 * - GeneratePostSuggestionsOutput - The return type for the generatePostSuggestions function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePostSuggestionsInputSchema = z.object({
  interests: z
    .string()
    .describe('A comma separated list of user interests (e.g. sports, technology, cooking).'),
  trendingNews: z.string().describe('A summary of trending news topics.'),
});
export type GeneratePostSuggestionsInput = z.infer<typeof GeneratePostSuggestionsInputSchema>;

const GeneratePostSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('An array of suggested post topics or content.'),
});
export type GeneratePostSuggestionsOutput = z.infer<typeof GeneratePostSuggestionsOutputSchema>;

export async function generatePostSuggestions(input: GeneratePostSuggestionsInput): Promise<GeneratePostSuggestionsOutput> {
  console.warn("AI feature 'generatePostSuggestions' is temporarily disabled.");
  return { suggestions: ["Feature temporarily disabled.", "Try creating a post about your favorite hobby!"] };
}
