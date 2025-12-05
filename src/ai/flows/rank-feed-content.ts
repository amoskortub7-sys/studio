
'use server';
/**
 * @fileOverview Ranks a list of posts for a user based on their interests.
 *
 * - rankFeedContent - A function that returns a personalized, ranked list of posts.
 * - RankFeedContentInput - The input type for the rankFeedContent function.
 * - RankFeedContentOutput - The return type for the rankFeedContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { mockUsers } from '@/lib/data';

const RankFeedContentInputSchema = z.object({
  userId: z.string().describe('The ID of the user for whom to rank the feed.'),
  posts: z.array(z.object({
    id: z.string(),
    content: z.string(),
    authorId: z.string(),
  })).describe('An array of posts to be ranked.'),
});
export type RankFeedContentInput = z.infer<typeof RankFeedContentInputSchema>;

const RankFeedContentOutputSchema = z.object({
  rankedPostIds: z
    .array(z.string())
    .describe('An array of post IDs, sorted from most to least relevant for the user.'),
});
export type RankFeedContentOutput = z.infer<typeof RankFeedContentOutputSchema>;


export async function rankFeedContent(input: RankFeedContentInput): Promise<RankFeedContentOutput> {
  return rankFeedContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rankFeedContentPrompt',
  input: {
    schema: z.object({
        userInterests: z.string(),
        posts: RankFeedContentInputSchema.shape.posts,
    })
  },
  output: {schema: RankFeedContentOutputSchema},
  prompt: `You are an expert content curator for a social media platform. Your task is to rank a list of posts for a user based on their stated interests.

User Interests:
"{{{userInterests}}}"

Posts to Rank:
{{#each posts}}
- Post ID: {{{id}}}, Content: "{{{content}}}"
{{/each}}

Based on the user's interests, sort the provided posts from most relevant to least relevant. Your output must only be a JSON object containing a 'rankedPostIds' array with the post IDs in the correct order.
`,
});

const rankFeedContentFlow = ai.defineFlow(
  {
    name: 'rankFeedContentFlow',
    inputSchema: RankFeedContentInputSchema,
    outputSchema: RankFeedContentOutputSchema,
  },
  async ({ userId, posts }) => {
    // In a real app, you'd fetch a detailed user interest profile.
    // For now, we'll use the user's bio as a proxy for their interests.
    const user = mockUsers.find(u => u.id === userId);
    const userInterests = user?.bio || 'general topics';
    
    // The model might not be able to handle a huge list of posts at once.
    // In a production system, you'd implement pagination or a more complex pre-filtering step.
    const postsToRank = posts.slice(0, 50);

    const { output } = await prompt({
        userInterests,
        posts: postsToRank,
    });
    
    return output!;
  }
);
