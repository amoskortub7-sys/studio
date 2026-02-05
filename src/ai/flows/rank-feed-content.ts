'use server';
/**
 * @fileOverview Ranks a list of posts for a user's feed based on their interests and content relevance.
 *
 * - rankFeedContent - A function that returns a personalized, ranked list of posts.
 * - RankFeedContentInput - The input type for the rankFeedContent function.
 * - RankFeedContentOutput - The return type for the rankFeedContent function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RankFeedContentInputSchema = z.object({
  userId: z.string().describe('The ID of the user for whom to rank the feed.'),
  posts: z.array(z.object({
    id: z.string(),
    content: z.string(),
    authorId: z.string(),
  })).describe('An array of posts to be ranked.'),
  userInterests: z.string().describe("A summary of the user's interests, bio, and recent activity."),
});
export type RankFeedContentInput = z.infer<typeof RankFeedContentInputSchema>;

const RankFeedContentOutputSchema = z.object({
  rankedPostIds: z
    .array(z.string())
    .describe('An array of post IDs, sorted from most to least relevant for the user.'),
});
export type RankFeedContentOutput = z.infer<typeof RankFeedContentOutputSchema>;


export async function rankFeedContent(input: RankFeedContentInput): Promise<RankFeedContentOutput> {
  console.warn("AI feature 'rankFeedContent' is temporarily disabled. Returning original post order.");
  // Fallback to returning the original, unranked order of posts.
  return { rankedPostIds: input.posts.map(p => p.id) };
}
