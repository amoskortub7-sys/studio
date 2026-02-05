
'use server';
/**
 * @fileOverview A flow to moderate post content against community guidelines.
 *
 * - moderatePost - A function that handles the post moderation process.
 * - ModeratePostInput - The input type for the moderatePost function.
 * - ModeratePostOutput - The return type for the moderatePost function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ModeratePostInputSchema = z.object({
  postContent: z.string().describe('The text content of the user\'s post.'),
});
export type ModeratePostInput = z.infer<typeof ModeratePostInputSchema>;

const ModeratePostOutputSchema = z.object({
  isFlagged: z.boolean().describe('Whether the post should be flagged for review.'),
  reason: z.string().optional().describe('A brief reason why the post was flagged (e.g., "Potential bullying", "Hate speech").'),
});
export type ModeratePostOutput = z.infer<typeof ModeratePostOutputSchema>;


export async function moderatePost(input: ModeratePostInput): Promise<ModeratePostOutput> {
  return moderatePostFlow(input);
}


const prompt = ai.definePrompt({
    name: 'moderatePostPrompt',
    model: 'together/mistralai/Mixtral-8x7B-Instruct-v0.1',
    input: { schema: ModeratePostInputSchema },
    output: { schema: ModeratePostOutputSchema },
    prompt: `You are an AI content moderator for a social media platform. Your task is to review the following post content and determine if it violates the community guidelines.

    Community Guidelines Summary:
    - **No Hate Speech:** Do not promote violence, discrimination, or disparage on the basis of race, religion, gender, etc.
    - **No Bullying or Harassment:** Do not target individuals with malicious insults, shaming, or threats.
    - **No Dangerous Content:** Do not encourage illegal or dangerous acts.
    - **No Spam:** Do not post repetitive, unsolicited, or commercial content.

    Review the following post content. If it violates any of these guidelines, set 'isFlagged' to true and provide a brief, specific reason (e.g., "Potential hate speech," "Looks like bullying"). If it is safe, set 'isFlagged' to false. Be strict but fair.

    Post Content:
    "{{{postContent}}}"`,
});


const moderatePostFlow = ai.defineFlow(
  {
    name: 'moderatePostFlow',
    inputSchema: ModeratePostInputSchema,
    outputSchema: ModeratePostOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

