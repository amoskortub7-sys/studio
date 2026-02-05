'use server';
/**
 * @fileOverview Generates a themed chat background using an AI image model.
 *
 * - generateChatBackground - A function that handles the background generation.
 * - GenerateChatBackgroundInput - The input type for the function.
 * - GenerateChatBackgroundOutput - The return type for the function.
 */

// AI functionality is temporarily disabled.
// import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateChatBackgroundInputSchema = z.object({
  themeName: z.string().describe('The name of the theme to generate a background for (e.g., "Love", "Football", "City").'),
});
export type GenerateChatBackgroundInput = z.infer<typeof GenerateChatBackgroundInputSchema>;

const GenerateChatBackgroundOutputSchema = z.object({
  imageUrl: z.string().describe('The generated image as a data URI.'),
});
export type GenerateChatBackgroundOutput = z.infer<typeof GenerateChatBackgroundOutputSchema>;


export async function generateChatBackground(input: GenerateChatBackgroundInput): Promise<GenerateChatBackgroundOutput> {
  console.warn("AI feature 'generateChatBackground' is temporarily disabled.");
  // Return a default placeholder image
  return { imageUrl: "https://picsum.photos/seed/default-chat-bg/1080/1920" };
}
