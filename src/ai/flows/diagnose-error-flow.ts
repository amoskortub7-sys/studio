
'use server';
/**
 * @fileOverview An AI flow for diagnosing application errors.
 */

import { anthropic } from '@/ai/genkit';
import { z } from 'zod';
import { databases, DATABASE_ID, ERROR_LOGS_COLLECTION_ID } from '@/lib/appwrite';

const DiagnoseErrorInputSchema = z.object({
  errorLogId: z.string().describe('The ID of the error log document in Appwrite.'),
});
export type DiagnoseErrorInput = z.infer<typeof DiagnoseErrorInputSchema>;

const DiagnoseErrorOutputSchema = z.object({
  diagnosis: z.string().describe("A clear, plain-English summary of what caused the error."),
  suggestedFix: z.string().describe("A high-level suggestion for how a developer could fix the issue."),
});
export type DiagnoseErrorOutput = z.infer<typeof DiagnoseErrorOutputSchema>;

const systemPrompt = `You are a senior software engineer for a Next.js/React application that uses Appwrite. Your task is to analyze an application error log and provide a clear diagnosis and a suggested fix. Your response must be a valid JSON object of the format { diagnosis: string, suggestedFix: string }. Do not add any text before or after the JSON.

Based on the information provided:
1.  **Diagnosis:** In simple terms, explain what went wrong and why. Identify the most likely root cause.
2.  **Suggested Fix:** Provide a high-level, actionable suggestion for a developer to resolve this error.
`;

export async function diagnoseError(input: DiagnoseErrorInput): Promise<DiagnoseErrorOutput> {
    const errorLogDoc = await databases.getDocument(DATABASE_ID, ERROR_LOGS_COLLECTION_ID, input.errorLogId);

    const userPrompt = `
Error Details:
- Message: ${errorLogDoc.errorMessage || 'No message'}
- Stack Trace: \`\`\`${errorLogDoc.stackTrace || 'No stack trace'}\`\`\`
- Context: \`\`\`${errorLogDoc.context || '{}'}\`\`\`
`;

    const aiResponse = await anthropic.messages.create({
        model: 'claude-3-sonnet-20240229',
        max_tokens: 2048,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
    });
    
    const jsonString = aiResponse.content[0].text;
    const output = DiagnoseErrorOutputSchema.parse(JSON.parse(jsonString));
    
    if (!output) {
        throw new Error('AI analysis failed to produce a result.');
    }
    
    // Update the error log with the diagnosis
    await databases.updateDocument(DATABASE_ID, ERROR_LOGS_COLLECTION_ID, input.errorLogId, {
        status: 'diagnosed',
        diagnosis: output.diagnosis,
        suggestedFix: output.suggestedFix,
    });
    
    return output;
}
