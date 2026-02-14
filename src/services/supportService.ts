
'use server';
import type { SupportTicket } from '@/lib/data';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';


export async function createSupportTicket(ticketData: Omit<SupportTicket, 'id' | 'timestamp' | 'status' | 'response' | 'resolvedAt'>): Promise<void> {
    const supportTicketsCollection = collection(db, 'supportTickets');
    await addDoc(supportTicketsCollection, {
        ...ticketData,
        status: 'open',
        timestamp: serverTimestamp(),
    });
}

export async function updateTicket(ticketId: string, updates: Partial<Omit<SupportTicket, 'id' | 'user' | 'subject' | 'message' | 'timestamp'>>): Promise<void> {
    const ticketRef = doc(db, 'supportTickets', ticketId);
    await updateDoc(ticketRef, {
        ...updates,
        resolvedAt: updates.status === 'resolved' ? serverTimestamp() : undefined,
    });
}
