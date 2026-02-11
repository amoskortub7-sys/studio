
'use server';
/**
 * @fileOverview An AI flow for auditing financial transactions for suspicious activity.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, addDoc, serverTimestamp } from 'firebase/firestore';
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


const auditPrompt = ai.definePrompt({
  name: 'auditTransactionsPrompt',
  input: { schema: z.object({ transactions: z.array(z.any()) }) },
  output: { schema: AuditOutputSchema },
  prompt: `You are an expert forensic accountant and fraud detection specialist for a social media platform. Your task is to analyze a batch of recent transactions and identify any suspicious patterns.

Here are the patterns to look for:
1.  **High-Frequency Trading:** A single user sending many small transactions in a short period. This could be an attempt to abuse the system or use automation.
2.  **Circular Transactions:** Money moving in a loop between a small, isolated group of users (e.g., User A -> User B -> User C -> User A). This is a strong indicator of currency laundering.
3.  **Unusually Large Amounts:** Transactions that are significantly larger than the average. Identify what "large" means relative to the provided data.
4.  **Source-Sink Behavior:** One user receiving funds from many different users and then sending it all to a single, different user.

Analyze the following JSON array of transactions. Each object contains 'fromUserId', 'toUserId', 'amount', 'currency', 'id', and 'date'.

<transactions>
{{{json transactions}}}
</transactions>

Based on your analysis, identify any suspicious activities and populate the 'findings' array. For each finding, provide a clear description, the IDs of the users and transactions involved, and a severity rating. If no suspicious activity is found, return an empty 'findings' array.`,
});

export async function auditTransactions(): Promise<AuditOutput> {
    // 1. Fetch recent transactions (e.g., last 24 hours)
    const twentyFourHoursAgo = Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    const transactionsRef = collection(db, 'transactions');
    const q = query(transactionsRef, where('date', '>=', twentyFourHoursAgo));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
        return { findings: [] };
    }

    const transactions = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: (doc.data().date as Timestamp)?.toDate().toISOString(),
    }));

    // 2. Run AI analysis
    const { output } = await auditPrompt({ transactions });
    const findings = output?.findings || [];

    // 3. Log alerts to Firestore
    if (findings.length > 0) {
        const alertsCollection = collection(db, 'adminAlerts');
        for (const finding of findings) {
            await addDoc(alertsCollection, {
                ...finding,
                timestamp: serverTimestamp(),
                status: 'new',
            });
        }
    }
    
    return { findings };
}
