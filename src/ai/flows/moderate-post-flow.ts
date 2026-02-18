
'use server';
/**
 * @fileOverview A content moderation flow using Anthropic's Claude.
 *
 * - moderatePost - A function that analyzes post content for safety.
 * - PostModerationInput - The input type for the moderatePost function.
 * - PostModerationOutput - The return type for the moderatePost function.
 */

import { anthropic } from '@/ai/genkit';
import { z } from 'zod';

export type PostModerationInput = string;

const ModerationOutputSchema = z.object({
  isSafe: z.boolean(),
  reason: z.string().optional(),
});
export type PostModerationOutput = z.infer<typeof ModerationOutputSchema>;

const systemPrompt = `You are a content moderator for a social media platform called VIMore. Your job is to determine if a piece of text violates the community guidelines. The guidelines prohibit: hate speech, harassment, graphic violence, adult content, and the promotion of illegal activities.

Analyze the user's text and respond ONLY with a valid JSON object in the format: { "isSafe": boolean, "reason": "A brief explanation if not safe" }.

If the content is safe, set "isSafe" to true.
If the content violates the guidelines, set "isSafe" to false and provide a brief, clear reason in the "reason" field.
`;

export async function moderatePost(input: PostModerationInput): Promise<PostModerationOutput> {
    if (!input || input.trim() === '') {
        return { isSafe: true };
    }

    try {
        const aiResponse = await anthropic.messages.create({
            model: 'claude-3-sonnet-20240229',
            max_tokens: 512,
            system: systemPrompt,
            messages: [{ role: 'user', content: `<TEXT_TO_MODERATE>${input}</TEXT_TO_MODERATE>` }],
        });

        const jsonString = aiResponse.content[0].text;
        const parsed = JSON.parse(jsonString);

        return ModerationOutputSchema.parse(parsed);

    } catch (error) {
        console.error("Error during content moderation with Anthropic:", error);
        // Fail-safe: if the AI service fails, we mark it as not safe for manual review.
        return {
            isSafe: false,
            reason: 'AI moderation check failed. Manual review required.',
        };
    }
}
