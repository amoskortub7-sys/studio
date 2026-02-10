
'use server';
/**
 * @fileOverview An AI flow for generating chat background images.
 */

import { ai } from '@/ai/genkit';
import { logApiUsage } from '@/services/usageLogService';
import { z } from 'zod';

export const GenerateChatBackgroundInputSchema = z.object({
  prompt: z.string().describe('A text prompt to generate an image from.'),
});
export type GenerateChatBackgroundInput = z.infer<typeof GenerateChatBackgroundInputSchema>;

export const GenerateChatBackgroundOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image.'),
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
  async ({ prompt }) => {
    await logApiUsage('googleAI_image');
    const { media } = await ai.generate({
      model: 'googleai/imagen-4.0-fast-generate-001',
      prompt: `A beautiful chat background for a social media app, based on the theme: ${prompt}. Cinematic, high detail, vibrant colors.`,
    });
    
    if (!media.url) {
      throw new Error('Image generation failed.');
    }

    return { imageUrl: media.url };
  }
);
