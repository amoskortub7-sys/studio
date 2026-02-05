'use server';
/**
 * @fileOverview Ranks a list of posts for a user's feed based on their interests and content relevance.
 *
 * - rankFeedContent - A function that returns a personalized, ranked list of posts.
 * - RankFeedContentInput - The input type for the rankFeedContent function.
 * - RankFeedContentOutput - The return type for the rankFeedContent function.
 */

import {ai} from '@/ai/genkit';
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
  return rankFeedContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rankFeedContentPrompt',
  model: 'together/mistralai/Mixtral-8x7B-Instruct-v0.1',
  input: {
    schema: z.object({
        userInterests: z.string(),
        posts: RankFeedContentInputSchema.shape.posts,
    })
  },
  output: {schema: RankFeedContentOutputSchema},
  prompt: `You are an expert AI content curator for a social media platform called VIMore. Your goal is to create a highly engaging and personalized "For You" feed.

Analyze the user's interests, which are based on their bio and recent activity:
"{{{userInterests}}}"

Now, review the following list of available posts. For each post, consider its content, topic, and tone.

Posts to Rank:
{{#each posts}}
- Post ID: {{{id}}}, Content: "{{{content}}}"
{{/each}}

Your task is to sort these posts in the order that would be most relevant and engaging for this specific user. Return only a JSON object containing a 'rankedPostIds' array with the post IDs in the correct, personalized order. Do not include posts that are completely irrelevant.
`,
});

const rankFeedContentFlow = ai.defineFlow(
  {
    name: 'rankFeedContentFlow',
    inputSchema: RankFeedContentInputSchema,
    outputSchema: RankFeedContentOutputSchema,
  },
  async ({ userId, posts, userInterests }) => {
    // In a production system, you'd implement pagination or a more complex pre-filtering step.
    const postsToRank = posts.slice(0, 50);

    const { output } = await prompt({
        userInterests,
        posts: postsToRank,
    });
    
    if (!output) {
      // Fallback in case the AI returns nothing. Return original order.
      return { rankedPostIds: postsToRank.map(p => p.id) };
    }
    
    return output;
  }
);
