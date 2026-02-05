
'use server';
/**
 * @fileOverview A flow to moderate post content against community guidelines.
 *
 * - moderatePost - A function that handles the post moderation process.
 * - ModeratePostInput - The input type for the moderatePost function.
 * - ModeratePostOutput - The return type for the moderatePost function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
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
  console.warn("AI feature 'moderatePost' is temporarily disabled.");
  // Default to not flagging any content.
  return { isFlagged: false };
}
