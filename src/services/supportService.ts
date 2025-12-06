'use server';

import { db } from '@/lib/firebase';
import type { SupportTicket } from '@/lib/data';
import { collection, getDocs, doc, updateDoc, addDoc, serverTimestamp, query, orderBy, Timestamp } from 'firebase/firestore';

export async function getSupportTickets(status: 'open' | 'in_progress' | 'resolved' | 'all' = 'all'): Promise<SupportTicket[]> {
  try {
    const ticketsCol = collection(db, 'supportTickets');
    let q;
    if (status !== 'all') {
      q = query(ticketsCol, where('status', '==', status), orderBy('timestamp', 'desc'));
    } else {
      q = query(ticketsCol, orderBy('timestamp', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
        ...doc.data(), 
        id: doc.id, 
        timestamp: (doc.data().timestamp as Timestamp).toDate(),
        resolvedAt: doc.data().resolvedAt ? (doc.data().resolvedAt as Timestamp).toDate() : undefined
    } as SupportTicket));
  } catch (error) {
    console.error("Error fetching support tickets: ", error);
    return [];
  }
}

export async function createSupportTicket(ticket: Omit<SupportTicket, 'id' | 'timestamp' | 'status'>): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'supportTickets'), {
            ...ticket,
            timestamp: serverTimestamp(),
            status: 'open'
        });
        return docRef.id;
    } catch (error) {
        console.error("Error creating support ticket: ", error);
        throw new Error("Could not submit support ticket.");
    }
}

export async function resolveSupportTicket(id: string, response: string): Promise<void> {
    try {
        const ticketRef = doc(db, 'supportTickets', id);
        await updateDoc(ticketRef, { 
            status: 'resolved',
            response: response,
            resolvedAt: serverTimestamp()
        });
    } catch (error) {
        console.error("Error resolving support ticket: ", error);
        throw new Error("Could not resolve support ticket.");
    }
}
