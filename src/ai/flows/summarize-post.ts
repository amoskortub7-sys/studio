
'use server';
/**
 * @fileOverview An AI flow for summarizing post content using Google AI.
 *
 * - summarizePost - A function that takes post content and returns a summary.
 * - SummarizePostInputSchema - The Zod schema for the input.
 * - SummarizePostOutputSchema - The Zod schema for the output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { logApiUsage } from '@/services/usageLogService';

export const SummarizePostInputSchema = z.object({
  postContent: z.string().describe('The text content of the post to be summarized.'),
});
export type SummarizePostInput = z.infer<typeof SummarizePostInputSchema>;

export const SummarizePostOutputSchema = z.object({
  summary: z.string().describe('A concise, neutral summary of the post content.'),
});
export type SummarizePostOutput = z.infer<typeof SummarizePostOutputSchema>;

export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
  return summarizePostFlow(input);
}

const summaryPrompt = ai.definePrompt({
  name: 'summarizePostPrompt',
  input: { schema: SummarizePostInputSchema },
  output: { schema: SummarizePostOutputSchema },
  prompt: `You are a helpful assistant that summarizes social media posts. Your goal is to provide a short, neutral summary of the provided text. Do not add any commentary or opinion. Focus only on the main points of the post.

Summarize the following post content:

"{{{postContent}}}"`,
});

const summarizePostFlow = ai.defineFlow(
  {
    name: 'summarizePostFlow',
    inputSchema: SummarizePostInputSchema,
    outputSchema: SummarizePostOutputSchema,
  },
  async (input) => {
    await logApiUsage('googleAI_text');
    const { output } = await summaryPrompt(input);
    return output!;
  }
);
