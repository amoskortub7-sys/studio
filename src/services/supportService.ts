
'use server';
import type { SupportTicket } from '@/lib/data';
import { databases, ID, DATABASE_ID, SUPPORT_TICKETS_COLLECTION_ID } from '@/lib/appwrite';


export async function createSupportTicket(ticketData: Omit<SupportTicket, 'id' | 'timestamp' | 'status' | 'response' | 'resolvedAt'>): Promise<void> {
    await databases.createDocument(DATABASE_ID, SUPPORT_TICKETS_COLLECTION_ID, ID.unique(), {
        ...ticketData,
        status: 'open',
        timestamp: new Date().toISOString(),
    });
}

export async function updateTicket(ticketId: string, updates: Partial<Omit<SupportTicket, 'id' | 'user' | 'subject' | 'message' | 'timestamp'>>): Promise<void> {
    const updateData = {
        ...updates,
        resolvedAt: updates.status === 'resolved' ? new Date().toISOString() : undefined,
    };
    await databases.updateDocument(DATABASE_ID, SUPPORT_TICKETS_COLLECTION_ID, ticketId, updateData);
}
