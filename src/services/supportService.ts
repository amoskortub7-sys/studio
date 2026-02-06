
'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDocs, updateDoc, query, where, addDoc, Timestamp } from 'firebase/firestore';
import type { SupportTicket } from '@/lib/data';

export async function getSupportTickets(status: 'all' | 'open' | 'resolved' = 'all'): Promise<SupportTicket[]> {
    if (!db) return [];
    
    const ticketsRef = collection(db, 'supportTickets');
    const q = status !== 'all' ? query(ticketsRef, where('status', '==', status)) : ticketsRef;
    
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SupportTicket));
}

export async function createSupportTicket(ticket: Omit<SupportTicket, 'id' | 'timestamp' | 'status'>) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const ticketsRef = collection(db, 'supportTickets');
    await addDoc(ticketsRef, {
        ...ticket,
        timestamp: Timestamp.now(),
        status: 'open',
    });
}

export async function resolveSupportTicket(id: string, response: string) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const ticketRef = doc(db, 'supportTickets', id);
    await updateDoc(ticketRef, {
        status: 'resolved',
        response: response,
        resolvedAt: Timestamp.now()
    });
}
