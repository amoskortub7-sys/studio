
'use server';
/**
 * @fileOverview An AI flow for generating chat background images.
 * This is currently stubbed to return a static image during the migration from Google AI.
 */

import { z } from 'zod';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const GenerateChatBackgroundInputSchema = z.object({
  prompt: z.string().describe('A text prompt to generate an image from.'),
});
export type GenerateChatBackgroundInput = z.infer<typeof GenerateChatBackgroundInputSchema>;

export const GenerateChatBackgroundOutputSchema = z.object({
  imageUrl: z.string().describe('The data URI of the generated image.'),
});
export type GenerateChatBackgroundOutput = z.infer<typeof GenerateChatBackgroundOutputSchema>;

export async function generateChatBackground(input: GenerateChatBackgroundInput): Promise<GenerateChatBackgroundOutput> {
  // This feature is temporarily disabled as Anthropic does not generate images.
  // We are returning a static placeholder image to keep the UI functional.
  // TODO: Integrate a new image generation service (e.g., Stability AI) and re-enable this.
  
  const defaultBg = PlaceHolderImages.find(p => p.id === 'chat-bg-default');

  if (!defaultBg) {
    throw new Error('Default background image not found.');
  }

  return { imageUrl: defaultBg.imageUrl };
}
