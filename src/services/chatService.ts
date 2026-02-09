
'use server';
import { type User, type Message } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';

export async function sendMessageToDb(conversationId: string, message: Partial<Omit<Message, 'id' | 'timestamp' | 'status' | 'reactions'>>): Promise<string> {
    console.log(`(Mock) Sending message to ${conversationId}:`, message);
    // In a real app, this would write to Firestore. Here, we just simulate success.
    return Promise.resolve(uuidv4());
}

export async function createCallSession(caller: User, receiver: User, type: 'audio' | 'video', conversationId: string): Promise<string> {
    console.log(`(Mock) Creating ${type} call session between ${caller.name} and ${receiver.name}`);
    // In a real app, this would create a call session document in Firestore.
    return Promise.resolve(`session_${uuidv4()}`);
}
