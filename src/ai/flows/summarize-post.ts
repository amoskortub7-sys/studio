
'use server';
/**
 * @fileOverview An AI flow for summarizing post content using Groq.
 */

import { groq } from '@/ai/groq';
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
Your response MUST be ONLY a valid JSON object of the format { "summary": "your summary here" }. Do not include any text before or after the JSON.`;


export async function summarizePost(input: SummarizePostInput): Promise<SummarizePostOutput> {
    const userPrompt = `Summarize the following post content: "${input.postContent}"`;
    
    const aiResponse = await groq.chat.completions.create({
        model: 'llama3-8b-8192',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
    });

    const jsonString = aiResponse.choices[0].message.content;
    const parsed = JSON.parse(jsonString!);
    return SummarizePostOutputSchema.parse(parsed);
}
