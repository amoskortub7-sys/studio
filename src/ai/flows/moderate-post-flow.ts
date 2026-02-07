
'use server';
/**
 * @fileOverview A flow to moderate post content against community guidelines.
 *
 * - moderatePost - A function that handles the post moderation process.
 * - ModeratePostInput - The input type for the moderatePost function.
 * - ModeratePostOutput - The return type for the moderatePost function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---

const ModeratePostInputSchema = z.object({
  content: z.string().describe('The text content of the post to be moderated.'),
});
export type ModeratePostInput = z.infer<typeof ModeratePostInputSchema>;

const ModeratePostOutputSchema = z.object({
  isFlagged: z.boolean().describe('Set to true if the content violates community guidelines, false otherwise.'),
  reason: z.string().optional().describe('If flagged, a brief explanation for the violation (e.g., "Hate Speech", "Spam", "Harassment").'),
});
export type ModeratePostOutput = z.infer<typeof ModeratePostOutputSchema>;

// --- Prompt ---
const moderationPrompt = ai.definePrompt({
  name: 'moderatePostPrompt',
  input: { schema: ModeratePostInputSchema },
  output: { schema: ModeratePostOutputSchema },
  prompt: `You are a content moderator for a social media platform. Your task is to determine if the following post content violates our community guidelines.

Our guidelines prohibit:
- Hate speech (attacks on race, religion, gender, etc.)
- Harassment and bullying
- Glorification of violence or self-harm
- Spam and scams
- Nudity and sexually explicit content

Post Content:
"{{{content}}}"

Analyze the content and determine if it should be flagged. If it is a clear violation, set isFlagged to true and provide a brief reason. If it is not a violation, set isFlagged to false. Be strict but fair.`,
});

// --- Flow ---

const moderatePostFlow = ai.defineFlow(
  {
    name: 'moderatePostFlow',
    inputSchema: ModeratePostInputSchema,
    outputSchema: ModeratePostOutputSchema,
  },
  async (input) => {
    // Additionally, use Genkit's built-in safety features.
    // This provides a first line of defense.
    const { output, safetyFeedback } = await moderationPrompt(input);

    if (safetyFeedback && safetyFeedback.some(fb => fb.rating?.severity === 'HIGH' || fb.rating?.severity === 'MEDIUM')) {
        return { isFlagged: true, reason: 'Violates platform safety policies.' };
    }
    
    return output!;
  }
);


// --- Exported Function ---

export async function moderatePost(input: ModeratePostInput): Promise<ModeratePostOutput> {
  return moderatePostFlow(input);
}
