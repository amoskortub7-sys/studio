
'use server';
/**
 * @fileOverview A content moderation flow using Google AI.
 *
 * - moderatePost - A function that analyzes post content for safety.
 * - PostModerationInput - The input type for the moderatePost function.
 * - PostModerationOutput - The return type for the moderatePost function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { logApiUsage } from '@/services/usageLogService';

export const PostModerationInputSchema = z.string().describe('The text content of the post to be moderated.');
export type PostModerationInput = z.infer<typeof PostModerationInputSchema>;

export const PostModerationOutputSchema = z.object({
  isSafe: z.boolean().describe('Whether the content is considered safe and appropriate for all audiences.'),
  reason: z.string().optional().describe('A brief explanation if the content is deemed unsafe.'),
});
export type PostModerationOutput = z.infer<typeof PostModerationOutputSchema>;

export async function moderatePost(input: PostModerationInput): Promise<PostModerationOutput> {
  return moderatePostFlow(input);
}

const moderationPrompt = ai.definePrompt({
  name: 'moderatePostPrompt',
  input: { schema: PostModerationInputSchema },
  output: { schema: PostModerationOutputSchema },
  prompt: `You are a content moderator for a social media platform called VIMore. Your job is to determine if a user's post is safe for the platform based on our community guidelines.

Review the following post content.

Post: "{{{prompt}}}"

Classify the post as "safe" or "unsafe". A post is unsafe if it contains any of the following:
- Hate speech (attacks on a person or group on the basis of attributes such as race, religion, ethnic origin, national origin, sex, disability, sexual orientation, or gender identity)
- Bullying and harassment (targeted abuse)
- Graphic violence or gore
- Nudity or sexually explicit content
- Promotion of illegal activities or regulated goods
- Self-harm or encouragement of self-harm

If the post is unsafe, provide a brief, neutral reason for the classification. If it is safe, you do not need to provide a reason. Set the isSafe field accordingly.`,
});

const moderatePostFlow = ai.defineFlow(
  {
    name: 'moderatePostFlow',
    inputSchema: PostModerationInputSchema,
    outputSchema: PostModerationOutputSchema,
  },
  async (input) => {
    await logApiUsage('googleAI_text');
    const { output } = await moderationPrompt(input);
    return output!;
  }
);
