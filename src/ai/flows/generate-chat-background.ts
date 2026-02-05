'use server';
/**
 * @fileOverview Generates a themed chat background using an AI image model.
 *
 * - generateChatBackground - A function that handles the background generation.
 * - GenerateChatBackgroundInput - The input type for the function.
 * - GenerateChatBackgroundOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const GenerateChatBackgroundInputSchema = z.object({
  themeName: z.string().describe('The name of the theme to generate a background for (e.g., "Love", "Football", "City").'),
});
export type GenerateChatBackgroundInput = z.infer<typeof GenerateChatBackgroundInputSchema>;

const GenerateChatBackgroundOutputSchema = z.object({
  imageUrl: z.string().describe('The generated image as a data URI.'),
});
export type GenerateChatBackgroundOutput = z.infer<typeof GenerateChatBackgroundOutputSchema>;


export async function generateChatBackground(input: GenerateChatBackgroundInput): Promise<GenerateChatBackgroundOutput> {
  return generateChatBackgroundFlow(input);
}


const generateChatBackgroundFlow = ai.defineFlow(
  {
    name: 'generateChatBackgroundFlow',
    inputSchema: GenerateChatBackgroundInputSchema,
    outputSchema: GenerateChatBackgroundOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
        model: googleAI.model('imagen-2'),
        prompt: `Generate a subtle, high-quality, and artistic chat background wallpaper with a "${input.themeName}" theme. The design should be visually pleasing but not distracting, suitable for a messaging app. Avoid text and complex objects. Focus on mood, color, and texture.`,
    });

    if (!media.url) {
        throw new Error('The AI model did not return an image.');
    }
    
    return {
        imageUrl: media.url,
    };
  }
);
