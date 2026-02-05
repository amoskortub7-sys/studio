'use server';

/**
 * @fileOverview Summarizes a long post or article.
 *
 * - summarizePost - A function that summarizes the post content.
 * - SummarizePostInput - The input type for the summarizePost function.
 * - SummarizePostOutput - The return type for the summarizePost function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizePostInputSchema = z.object({
  postContent: z.string().describe('The content of the post to summarize.'),
});
export type SummarizePostInput = z.infer<typeof SummarizePostInputSchema>;

const SummarizePostOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the post content.'),
});
export type SummarizePostOutput = z.infer<typeof SummarizePostOutputSchema>;

export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
  console.warn("AI feature 'summarizePost' is temporarily disabled.");
  return { summary: "AI summarization is currently unavailable." };
}
