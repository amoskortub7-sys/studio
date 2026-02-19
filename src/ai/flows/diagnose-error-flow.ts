
'use server';
/**
 * @fileOverview An AI flow for diagnosing application errors.
 */
import { groq } from '@/ai/groq';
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

const systemPrompt = `You are a senior software engineer for a Next.js/React application that uses Appwrite. Your task is to analyze an application error log and provide a clear diagnosis and a suggested fix. 
Your response must be ONLY a valid JSON object that conforms to the following Zod schema:
${JSON.stringify(DiagnoseErrorOutputSchema.shape)}
Do not add any text before or after the JSON.

Based on the information provided:
1.  **Diagnosis:** In simple terms, explain what went wrong and why. Identify the most likely root cause.
2.  **Suggested Fix:** Provide a high-level, actionable suggestion for a developer to resolve this error.`;


export async function diagnoseError(input: DiagnoseErrorInput): Promise<DiagnoseErrorOutput> {
    const errorLogDoc = await databases.getDocument(DATABASE_ID, ERROR_LOGS_COLLECTION_ID, input.errorLogId);

    const userPrompt = `
Error Details:
- Message: ${errorLogDoc.errorMessage || 'No message'}
- Stack Trace: \`\`\`${errorLogDoc.stackTrace || 'No stack trace'}\`\`\`
- Context: \`\`\`${errorLogDoc.context || '{}'}\`\`\`
`;

    const aiResponse = await groq.chat.completions.create({
        model: 'llama3-8b-8192',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
    });
    
    const jsonString = aiResponse.choices[0].message.content;
    const output = DiagnoseErrorOutputSchema.parse(JSON.parse(jsonString!));
    
    await databases.updateDocument(DATABASE_ID, ERROR_LOGS_COLLECTION_ID, input.errorLogId, {
        status: 'diagnosed',
        diagnosis: output.diagnosis,
        suggestedFix: output.suggestedFix,
    });
    
    return output;
}
