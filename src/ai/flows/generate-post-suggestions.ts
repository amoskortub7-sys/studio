
'use server';

/**
 * @fileOverview A flow to generate post suggestions based on trending news or user interests.
 *
 * - generatePostSuggestions - A function that generates post suggestions.
 * - GeneratePostSuggestionsInput - The input type for the generatePostSuggestions function.
 * - GeneratePostSuggestionsOutput - The return type for the generatePostSuggestions function.
 */

import {ai} from '@/ai/genkit';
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
  return generatePostSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePostSuggestionsPrompt',
  model: 'together/mistralai/Mixtral-8x7B-Instruct-v0.1',
  input: {schema: GeneratePostSuggestionsInputSchema},
  output: {schema: GeneratePostSuggestionsOutputSchema},
  prompt: `You are a social media expert. Your task is to suggest post topics or content based on trending news and user interests.

Trending News: {{{trendingNews}}}
User Interests: {{{interests}}}

Generate a list of 3-5 engaging post suggestions that would be relevant to the user.

Format the output as a JSON object with a 'suggestions' key containing an array of strings.`,
});

const generatePostSuggestionsFlow = ai.defineFlow(
  {
    name: 'generatePostSuggestionsFlow',
    inputSchema: GeneratePostSuggestionsInputSchema,
    outputSchema: GeneratePostSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
