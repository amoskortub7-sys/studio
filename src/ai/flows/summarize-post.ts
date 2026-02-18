
'use server';
/**
 * @fileOverview An AI flow for summarizing post content using Anthropic.
 *
 * - summarizePost - A function that takes post content and returns a summary.
 * - SummarizePostInputSchema - The Zod schema for the input.
 * - SummarizePostOutputSchema - The Zod schema for the output.
 */

import { anthropic } from '@/ai/genkit';
import { z } from 'zod';

export const SummarizePostInputSchema = z.object({
  postContent: z.string().describe('The text content of the post to be summarized.'),
});
export type SummarizePostInput = z.infer<typeof SummarizePostInputSchema>;

export const SummarizePostOutputSchema = z.object({
  summary: z.string().describe('A concise, neutral summary of the post content.'),
});
export type SummarizePostOutput = z.infer<typeof SummarizePostOutputSchema>;

const systemPrompt = `You are a helpful assistant that summarizes social media posts. Your goal is to provide a short, neutral summary of the provided text. Do not add any commentary or opinion. Focus only on the main points of the post.
Your response MUST be a valid JSON object of the format { "summary": "your summary here" }. Do not include any text before or after the JSON.`;


export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
    const userPrompt = `Summarize the following post content: "${input.postContent}"`;
    
    const aiResponse = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
    });

    const jsonString = aiResponse.content[0].text;
    const parsed = JSON.parse(jsonString);
    return SummarizePostOutputSchema.parse(parsed);
}
