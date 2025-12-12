'use server';

import { mockSupportTickets } from '@/lib/data';
import type { SupportTicket } from '@/lib/data';

// Helper to simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));


export async function getSupportTickets(status: 'open' | 'in_progress' | 'resolved' | 'all' = 'all'): Promise<SupportTicket[]> {
  await delay(300);
  if (status === 'all') {
      return mockSupportTickets;
  }
  return mockSupportTickets.filter(t => t.status === status);
}

export async function createSupportTicket(ticket: Omit<SupportTicket, 'id' | 'timestamp' | 'status'>): Promise<string> {
    await delay(300);
    const newTicket: SupportTicket = {
        ...ticket,
        id: `ticket-${Date.now()}`,
        timestamp: new Date(),
        status: 'open'
    };
    mockSupportTickets.unshift(newTicket);
    return newTicket.id;
}

export async function resolveSupportTicket(id: string, response: string): Promise<void> {
    await delay(200);
    const ticket = mockSupportTickets.find(t => t.id === id);
    if (ticket) {
        ticket.status = 'resolved';
        ticket.response = response;
        ticket.resolvedAt = new Date();
    }
}

    