
'use server';
/**
 * @fileOverview An AI flow for diagnosing application errors.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

const DiagnoseErrorInputSchema = z.object({
  errorLogId: z.string().describe('The ID of the error log document in Firestore.'),
});
export type DiagnoseErrorInput = z.infer<typeof DiagnoseErrorInputSchema>;

const DiagnoseErrorOutputSchema = z.object({
  diagnosis: z.string().describe("A clear, plain-English summary of what caused the error."),
  suggestedFix: z.string().describe("A high-level suggestion for how a developer could fix the issue."),
});
export type DiagnoseErrorOutput = z.infer<typeof DiagnoseErrorOutputSchema>;


const errorDiagnosisPrompt = ai.definePrompt({
  name: 'diagnoseErrorPrompt',
  input: { schema: z.object({ errorMessage: z.string(), stackTrace: z.string(), context: z.string() }) },
  output: { schema: DiagnoseErrorOutputSchema },
  prompt: `You are a senior software engineer for a Next.js/React application that uses Firebase. Your task is to analyze an application error log and provide a clear diagnosis and a suggested fix.

Error Details:
- Message: {{{errorMessage}}}
- Stack Trace: \`\`\`{{{stackTrace}}}\`\`\`
- Context: \`\`\`{{{context}}}\`\`\`

Based on the information provided:
1.  **Diagnosis:** In simple terms, explain what went wrong and why. Identify the most likely root cause.
2.  **Suggested Fix:** Provide a high-level, actionable suggestion for a developer to resolve this error.
`,
});

export async function diagnoseError(input: DiagnoseErrorInput): Promise<DiagnoseErrorOutput> {
    const errorLogRef = doc(db, 'errorLogs', input.errorLogId);
    const errorLogDoc = await getDoc(errorLogRef);

    if (!errorLogDoc.exists()) {
        throw new Error('Error log not found.');
    }

    const logData = errorLogDoc.data();
    
    const analysisInput = {
        errorMessage: logData.errorMessage || 'No message',
        stackTrace: logData.stackTrace || 'No stack trace',
        context: JSON.stringify(logData.context) || '{}',
    };

    const { output } = await errorDiagnosisPrompt(analysisInput);
    
    if (!output) {
        throw new Error('AI analysis failed to produce a result.');
    }
    
    // Update the error log with the diagnosis
    await updateDoc(errorLogRef, {
        status: 'diagnosed',
        diagnosis: output.diagnosis,
        suggestedFix: output.suggestedFix,
    });
    
    return output;
}
