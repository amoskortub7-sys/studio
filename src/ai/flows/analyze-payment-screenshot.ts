'use server';
/**
 * @fileOverview An AI agent that analyzes a payment screenshot to verify the transaction.
 *
 * - analyzePaymentScreenshot - A function that kicks off the screenshot analysis.
 * - AnalyzePaymentScreenshotInput - The input type for the function.
 * - AnalyzePaymentScreenshotOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

const AnalyzePaymentScreenshotInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A screenshot of a mobile money payment confirmation, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePaymentScreenshotInput = z.infer<typeof AnalyzePaymentScreenshotInputSchema>;

const AnalyzePaymentScreenshotOutputSchema = z.object({
  isPaymentScreenshot: z.boolean().describe('Whether the image appears to be a legitimate payment screenshot.'),
  amountSent: z.string().optional().describe('The detected amount sent, including currency if possible (e.g., "1500 LD", "10 USD").'),
  transactionCode: z.string().optional().describe('The transaction ID or reference code found in the image.'),
  paymentMethod: z.string().optional().describe('The detected payment provider (e.g., "Orange Money", "MTN Momo").'),
  reason: z.string().describe('A brief explanation of the findings. If it is not a payment screenshot, explain why.'),
});
export type AnalyzePaymentScreenshotOutput = z.infer<typeof AnalyzePaymentScreenshotOutputSchema>;

export async function analyzePaymentScreenshot(input: AnalyzePaymentScreenshotInput): Promise<AnalyzePaymentScreenshotOutput> {
  return analyzePaymentScreenshotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzePaymentScreenshotPrompt',
  input: {schema: AnalyzePaymentScreenshotInputSchema},
  output: {schema: AnalyzePaymentScreenshotOutputSchema},
  model: googleAI.model('gemini-1.5-flash'), // Use a vision-capable model
  prompt: `You are a financial verification agent. Your task is to analyze the provided image to determine if it is a valid mobile money payment screenshot. 
  
  Examine the image carefully.
  
  1.  **Determine Authenticity**: Decide if the image is a real screenshot from a payment app (like Orange Money, MTN Momo, etc.) or just a random photo.
  2.  **Extract Information**: If it looks legitimate, extract the following details:
      - The total amount of money sent.
      - Any transaction ID or reference code.
      - The name of the payment service (Orange, MTN, etc.).
  3.  **Provide a Reason**: Briefly explain your conclusion. For example, "This appears to be a valid Orange Money screenshot showing a transfer." or "This is not a payment screenshot; it is a picture of a car."

  Here is the image to analyze:
  {{media url=photoDataUri}}`,
});

const analyzePaymentScreenshotFlow = ai.defineFlow(
  {
    name: 'analyzePaymentScreenshotFlow',
    inputSchema: AnalyzePaymentScreenshotInputSchema,
    outputSchema: AnalyzePaymentScreenshotOutputSchema,
  },
  async (input) => {
    try {
        const { output } = await prompt(input);
        return output!;
    } catch (error) {
        console.error("AI analysis failed:", error);
        // Provide a fallback response on error
        return {
            isPaymentScreenshot: false,
            reason: "The AI analysis service failed to process the image. Please review it manually."
        };
    }
  }
);
