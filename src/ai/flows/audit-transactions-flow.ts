'use server';
/**
 * @fileOverview An AI flow for auditing financial transactions for suspicious activity.
 */

import { groq } from '@/ai/groq';
import { z } from 'zod';
import { databases, Query, DATABASE_ID, TRANSACTIONS_COLLECTION_ID, ADMIN_ALERTS_COLLECTION_ID } from '@/lib/appwrite';
import type { Transaction } from '@/lib/data';

const SuspiciousActivitySchema = z.object({
    pattern: z.string().describe("The type of suspicious pattern detected (e.g., 'High-Frequency Trading', 'Circular Transaction', 'Unusually Large Amount')."),
    description: z.string().describe("A plain-English explanation of why this activity is suspicious and what it could mean."),
    involvedUserIds: z.array(z.string()).describe("An array of user IDs involved in this specific pattern."),
    implicatedTransactionIds: z.array(z.string()).describe("An array of transaction IDs that are part of this suspicious pattern."),
    severity: z.enum(['low', 'medium', 'high']).describe("The estimated severity of the suspicious activity."),
});

const AuditOutputSchema = z.object({
    findings: z.array(SuspiciousActivitySchema).describe("A list of suspicious activities found in the transaction data."),
});
export type AuditOutput = z.infer<typeof AuditOutputSchema>;

const systemPrompt = `You are an expert forensic accountant and fraud detection specialist for a social media platform. Your task is to analyze a batch of recent transactions and identify any suspicious patterns.
Your response must be ONLY a valid JSON object that conforms to the following Zod schema:
${JSON.stringify(AuditOutputSchema.shape)}
Do not include any other text, markdown, or explanations before or after the JSON object.

Here are the patterns to look for:
1.  **High-Frequency Trading:** A single user sending many small transactions in a short period. This could be an attempt to abuse the system or use automation.
2.  **Circular Transactions:** Money moving in a loop between a small, isolated group of users (e.g., User A -> User B -> User C -> User A). This is a strong indicator of currency laundering.
3.  **Unusually Large Amounts:** Transactions that are significantly larger than the average. Identify what "large" means relative to the provided data.
4.  **Source-Sink Behavior:** One user receiving funds from many different users and then sending it all to a single, different user.

Analyze the following JSON array of transactions. Each object contains 'fromUserId', 'toUserId', 'amount', 'currency', 'id', and 'date'. Based on your analysis, identify any suspicious activities and populate the 'findings' array. If no suspicious activity is found, return an empty 'findings' array.`;


export async function auditTransactions(): Promise<AuditOutput> {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const response = await databases.listDocuments(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, [
        Query.greaterThanEqual('date', twentyFourHoursAgo)
    ]);
    
    if (response.documents.length === 0) {
        return { findings: [] };
    }

    const transactions = response.documents.map(doc => ({
        id: doc.$id,
        ...doc,
    }));

    const userPrompt = `<transactions>${JSON.stringify(transactions)}</transactions>`;

    const aiResponse = await groq.chat.completions.create({
        model: 'llama3-70b-8192',
        messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
        ],
        response_format: { type: 'json_object' },
    });
    
    const jsonString = aiResponse.choices[0].message.content;
    const parsed = JSON.parse(jsonString!);
    const output = AuditOutputSchema.parse(parsed);
    
    const findings = output?.findings || [];

    if (findings.length > 0) {
        for (const finding of findings) {
            await databases.createDocument(DATABASE_ID, ADMIN_ALERTS_COLLECTION_ID, 'unique()', {
                ...finding,
                status: 'new',
                timestamp: new Date().toISOString(),
            });
        }
    }
    
    return { findings };
}
