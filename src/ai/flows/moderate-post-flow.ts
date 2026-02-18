
'use server';
/**
 * @fileOverview A content moderation flow. This is temporarily stubbed during migration.
 *
 * - moderatePost - A function that analyzes post content for safety.
 * - PostModerationInput - The input type for the moderatePost function.
 * - PostModerationOutput - The return type for the moderatePost function.
 */

// This flow is temporarily stubbed during the migration from Google AI.
// It will be re-implemented using a new AI provider.

export type PostModerationInput = string;

export type PostModerationOutput = {
  isSafe: boolean;
  reason?: string;
};

export async function moderatePost(input: PostModerationInput): Promise<PostModerationOutput> {
  // Bypass moderation during migration
  return Promise.resolve({
    isSafe: true,
    reason: 'Moderation bypassed during migration.'
  });
}
