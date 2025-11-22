'use server';
/**
 * @fileOverview Analyzes a payment screenshot to extract transaction details.
 *
 * - analyzePaymentScreenshot - A function that handles the screenshot analysis.
 * - AnalyzePaymentScreenshotInput - The input type for the function.
 * - AnalyzePaymentScreenshotOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzePaymentScreenshotInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A screenshot of a mobile money payment confirmation, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePaymentScreenshotInput = z.infer<typeof AnalyzePaymentScreenshotInputSchema>;

const AnalyzePaymentScreenshotOutputSchema = z.object({
  isPaymentScreenshot: z.boolean().describe('Whether the image appears to be a payment confirmation screenshot.'),
  reason: z.string().describe('If not a payment screenshot, a brief reason why.'),
  paymentMethod: z.string().optional().describe('The payment service used (e.g., "Orange Money", "MTN Momo").'),
  amountSent: z.string().optional().describe('The total amount of money sent, including currency if visible (e.g., "500 LD", "$2.50 USD").'),
  transactionCode: z.string().optional().describe('The unique transaction code or ID from the payment reference/note, which should start with "VIM-".'),
});
export type AnalyzePaymentScreenshotOutput = z.infer<typeof AnalyzePaymentScreenshotOutputSchema>;


export async function analyzePaymentScreenshot(input: AnalyzePaymentScreenshotInput): Promise<AnalyzePaymentScreenshotOutput> {
  return analyzePaymentScreenshotFlow(input);
}


const prompt = ai.definePrompt({
    name: 'analyzePaymentScreenshotPrompt',
    input: { schema: AnalyzePaymentScreenshotInputSchema },
    output: { schema: AnalyzePaymentScreenshotOutputSchema },
    prompt: `You are a highly accurate AI Payment Verification Assistant. 
    Your task is to analyze the provided image and determine if it is a mobile money payment confirmation screenshot. 
    
    If it is a valid payment screenshot, extract the following information:
    1.  **Payment Method:** Identify the service used (e.g., "Orange Money", "MTN Momo").
    2.  **Amount Sent:** Find the exact amount of money transferred. Include currency symbols or codes like "USD", "$", "LD".
    3.  **Transaction Code:** Locate a unique transaction code in the payment reference or note. It will be in the format 'VIM-XXXX'. This is the most important piece of information.

    If the image is NOT a payment confirmation (e.g., it's a selfie, a landscape, or a random image), set 'isPaymentScreenshot' to false and provide a brief reason.

    Analyze the following image:
    {{media url=photoDataUri}}`,
});


const analyzePaymentScreenshotFlow = ai.defineFlow(
  {
    name: 'analyzePaymentScreenshotFlow',
    inputSchema: AnalyzePaymentScreenshotInputSchema,
    outputSchema: AnalyzePaymentScreenshotOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
