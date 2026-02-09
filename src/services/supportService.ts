
'use server';
import type { SupportTicket } from '@/lib/data';

export async function createSupportTicket(ticketData: Omit<SupportTicket, 'id' | 'timestamp' | 'status'>): Promise<void> {
    console.log('(Mock) Creating support ticket:', ticketData);
    return;
}
