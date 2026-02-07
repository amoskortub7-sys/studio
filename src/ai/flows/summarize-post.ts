
'use server';

/**
 * @fileOverview Summarizes a long post or article.
 *
 * - summarizePost - A function that summarizes the post content.
 * - SummarizePostInput - The input type for the summarizePost function.
 * - SummarizePostOutput - The return type for the summarizePost function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---

const SummarizePostInputSchema = z.object({
  postContent: z.string().describe('The text content of the post to be summarized.'),
});
export type SummarizePostInput = z.infer<typeof SummarizePostInputSchema>;

const SummarizePostOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the post content.'),
});
export type SummarizePostOutput = z.infer<typeof SummarizePostOutputSchema>;

// --- Prompt ---

const summarizePrompt = ai.definePrompt({
  name: 'summarizePostPrompt',
  input: { schema: SummarizePostInputSchema },
  output: { schema: SummarizePostOutputSchema },
  prompt: `Summarize the following post content into a single, concise paragraph.

Post Content:
{{{postContent}}}
`,
});

// --- Flow ---

const summarizePostFlow = ai.defineFlow(
  {
    name: 'summarizePostFlow',
    inputSchema: SummarizePostInputSchema,
    outputSchema: SummarizePostOutputSchema,
  },
  async (input) => {
    const { output } = await summarizePrompt(input);
    return output!;
  }
);

// --- Exported Function ---

export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
  return summarizePostFlow(input);
}
