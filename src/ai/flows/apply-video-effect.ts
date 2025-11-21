
'use server';
/**
 * @fileOverview Applies a visual effect to an image using an AI model.
 *
 * - applyVideoEffect - A function that handles the image transformation.
 * - ApplyVideoEffectInput - The input type for the applyVideoEffect function.
 * - ApplyVideoEffectOutput - The return type for the applyVideoEffect function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ApplyVideoEffectInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a person, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  effectPrompt: z.string().describe('A prompt describing the effect to apply to the photo.'),
});
export type ApplyVideoEffectInput = z.infer<typeof ApplyVideoEffectInputSchema>;

const ApplyVideoEffectOutputSchema = z.object({
    imageDataUri: z.string().describe('The transformed image as a data URI.'),
});
export type ApplyVideoEffectOutput = z.infer<typeof ApplyVideoEffectOutputSchema>;


export async function applyVideoEffect(input: ApplyVideoEffectInput): Promise<ApplyVideoEffectOutput> {
  return applyVideoEffectFlow(input);
}


const applyVideoEffectFlow = ai.defineFlow(
  {
    name: 'applyVideoEffectFlow',
    inputSchema: ApplyVideoEffectInputSchema,
    outputSchema: ApplyVideoEffectOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
        model: 'googleai/gemini-2.5-flash-image-preview',
        prompt: [
            { media: { url: input.photoDataUri } },
            { text: input.effectPrompt },
        ],
        config: {
            responseModalities: ['TEXT', 'IMAGE'],
        },
    });

    if (!media.url) {
        throw new Error('The AI model did not return an image.');
    }
    
    return {
        imageDataUri: media.url,
    };
  }
);

    