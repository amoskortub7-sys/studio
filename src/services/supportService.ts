
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, setDoc, serverTimestamp, query, where, updateDoc } from 'firebase/firestore';
import type { SupportTicket, User } from '@/lib/data';
import { getUser } from './userService';

const fromFirestore = async (docSnap: any): Promise<SupportTicket> => {
    const data = docSnap.data();
    const user = await getUser(data.user.id) as User; // User must exist for a ticket
    return {
        id: docSnap.id,
        ...data,
        user,
        timestamp: data.timestamp.toDate(),
        resolvedAt: data.resolvedAt?.toDate(),
    } as SupportTicket;
};


export async function getSupportTickets(status: 'open' | 'in_progress' | 'resolved' | 'all' = 'all'): Promise<SupportTicket[]> {
  const ticketsCol = collection(db, 'supportTickets');
  let q;
  if (status === 'all') {
      q = ticketsCol;
  } else {
      q = query(ticketsCol, where('status', '==', status));
  }
  const snapshot = await getDocs(q);
  return Promise.all(snapshot.docs.map(doc => fromFirestore(doc)));
}

export async function createSupportTicket(ticket: Omit<SupportTicket, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const newTicketRef = doc(collection(db, 'supportTickets'));
    const ticketData = {
        ...ticket,
        user: { id: ticket.user.id, name: ticket.user.name, username: ticket.user.username }, // Snapshot user info
        timestamp: serverTimestamp(),
        status: 'open'
    };
    await setDoc(newTicketRef, ticketData);
    return newTicketRef.id;
}

export async function resolveSupportTicket(id: string, response: string): Promise<void> {
    const ticketRef = doc(db, 'supportTickets', id);
    await updateDoc(ticketRef, {
        status: 'resolved',
        response: response,
        resolvedAt: serverTimestamp()
    });
}
