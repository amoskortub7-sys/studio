
'use server';
/**
 * @fileOverview A content moderation flow using Groq.
 */
import { groq } from '@/ai/groq';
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
        const aiResponse = await groq.chat.completions.create({
            model: 'llama3-8b-8192', // Fast and effective for moderation
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: `<TEXT_TO_MODERATE>${input}</TEXT_TO_MODERATE>` }
            ],
            response_format: { type: 'json_object' },
        });

        const jsonString = aiResponse.choices[0].message.content;
        const parsed = JSON.parse(jsonString!);
        return ModerationOutputSchema.parse(parsed);

    } catch (error) {
        console.error("Error during content moderation with Groq:", error);
        // Fail-safe: if the AI service fails, we mark it as not safe for manual review.
        return {
            isSafe: false,
            reason: 'AI moderation check failed. Manual review required.',
        };
    }
}
