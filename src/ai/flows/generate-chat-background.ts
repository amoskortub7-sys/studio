
'use server';
/**
 * @fileOverview Generates a themed chat background using an AI image model.
 *
 * - generateChatBackground - A function that handles the background generation.
 * - GenerateChatBackgroundInput - The input type for the function.
 * - GenerateChatBackgroundOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

// --- Schemas ---

const GenerateChatBackgroundInputSchema = z.object({
  theme: z.string().describe('The theme for the chat background, e.g., "surreal dreamscape", "cozy library", "futuristic city".'),
});
export type GenerateChatBackgroundInput = z.infer<typeof GenerateChatBackgroundInputSchema>;

const GenerateChatBackgroundOutputSchema = z.object({
  imageUrl: z.string().describe('A data URI of the generated image.'),
});
export type GenerateChatBackgroundOutput = z.infer<typeof GenerateChatBackgroundOutputSchema>;

// --- Flow ---

const generateChatBackgroundFlow = ai.defineFlow(
  {
    name: 'generateChatBackgroundFlow',
    inputSchema: GenerateChatBackgroundInputSchema,
    outputSchema: GenerateChatBackgroundOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `A beautiful, atmospheric, vertical (9:16 aspect ratio) chat background image for a mobile app. The theme is: ${input.theme}. The image should be visually pleasing but not distracting.`,
    });

    if (!media.url) {
      throw new Error('Image generation failed to return a URL.');
    }

    return { imageUrl: media.url };
  }
);

// --- Exported Function ---
export async function generateChatBackground(input: GenerateChatBackgroundInput): Promise<GenerateChatBackgroundOutput> {
  return generateChatBackgroundFlow(input);
}
