
'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, orderBy, Timestamp, addDoc, serverTimestamp, updateDoc, doc, setDoc } from 'firebase/firestore';
import type { Conversation, User, Message, CallSession } from '@/lib/data';
import { getUser } from './userService';

// Helper function to fetch multiple users efficiently
async function getUsersByIds(userIds: string[]): Promise<Map<string, User>> {
    const usersMap = new Map<string, User>();
    if (!db || userIds.length === 0) return usersMap;
    
    // Firestore 'in' query supports up to 30 values.
    const chunks: string[][] = [];
    for (let i = 0; i < userIds.length; i += 30) {
        chunks.push(userIds.slice(i, i + 30));
    }
    
    await Promise.all(chunks.map(async (chunk) => {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where('__name__', 'in', chunk));
        const querySnapshot = await getDocs(q);
        querySnapshot.forEach((doc) => {
            usersMap.set(doc.id, { id: doc.id, ...doc.data() } as User);
        });
    }));

    return usersMap;
}

export async function getConversations(userId: string): Promise<Conversation[]> {
    if (!db) return [];

    const conversationsRef = collection(db, 'conversations');
    // Query for conversations where the current user is a participant
    const q = query(
        conversationsRef,
        where('participantIds', 'array-contains', userId),
        orderBy('lastMessageTimestamp', 'desc')
    );

    const snapshot = await getDocs(q);
    if (snapshot.empty) {
        return [];
    }

    const conversationsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));

    // Gather all unique participant IDs from all conversations
    const allParticipantIds = new Set<string>();
    conversationsData.forEach(convo => {
        convo.participantIds.forEach((id: string) => allParticipantIds.add(id));
    });

    // Fetch all participant user objects in one go
    const usersMap = await getUsersByIds(Array.from(allParticipantIds));

    // Hydrate conversations with full participant user objects
    const hydratedConversations = conversationsData.map(convoData => {
        const participants = convoData.participantIds
            .map((id: string) => usersMap.get(id))
            .filter(Boolean) as User[];
        
        return {
            ...convoData,
            participants,
        } as Conversation;
    });

    return hydratedConversations;
}

export async function createConversationInDb(participants: User[]): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");

    const participantIds = participants.map(p => p.id);

    const newConversationData = {
        type: participants.length > 2 ? 'group' : 'direct',
        participantIds: participantIds,
        lastMessageTimestamp: serverTimestamp(),
        lastMessageContent: 'New conversation created.',
        name: participants.length > 2 ? `Group with ${participants.slice(1).map(p => p.name.split(' ')[0]).join(', ')}` : '',
        adminIds: participants.length > 2 ? [participants[0].id] : [],
        unreadCount: 0,
        isPinned: false,
        isMuted: false,
    };
    
    const conversationRef = collection(db, 'conversations');
    const docRef = await addDoc(conversationRef, newConversationData);
    return docRef.id;
}


export async function sendMessageToDb(conversationId: string, message: Partial<Omit<Message, 'id' | 'timestamp' | 'status' | 'reactions'>>) {
    if (!db) throw new Error("Firestore not initialized.");

    const convoRef = doc(db, 'conversations', conversationId);
    const messagesRef = collection(convoRef, 'messages');
    
    // Add the new message to the 'messages' subcollection
    await addDoc(messagesRef, {
        ...message,
        timestamp: serverTimestamp(),
        status: 'sent',
        reactions: [],
    });

    // Determine preview content
    let previewContent = '';
    if (message.content) {
        previewContent = message.content;
    } else if (message.image) {
        previewContent = 'Sent an image';
    } else if (message.video) {
        previewContent = 'Sent a video';
    } else if (message.voiceMemo) {
        previewContent = 'Sent a voice message';
    } else if (message.poll) {
        previewContent = 'Sent a poll';
    } else if (message.document) {
        previewContent = 'Sent a document';
    } else {
        previewContent = 'New Message';
    }
    
    // Update the parent conversation document with the latest message info
    await updateDoc(convoRef, {
        lastMessageContent: previewContent,
        lastMessageTimestamp: serverTimestamp(),
    });
}


// --- Call Management ---
export async function createCallSession(caller: User, receiver: User, type: 'audio' | 'video', channelName: string): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");

    const callDocRef = doc(db, 'calls', channelName);
    
    const callSession: Omit<CallSession, 'id'> = {
        channelName,
        caller: { id: caller.id, name: caller.name, username: caller.username, avatar: caller.avatar },
        receiver: { id: receiver.id, name: receiver.name, username: receiver.username, avatar: receiver.avatar },
        status: 'ringing',
        type,
        createdAt: Timestamp.now(),
    };

    await setDoc(callDocRef, callSession);
    return callDocRef.id;
}

export async function updateCallStatus(callId: string, status: CallSession['status']) {
    if (!db) throw new Error("Firestore not initialized.");
    const callDocRef = doc(db, 'calls', callId);
    await updateDoc(callDocRef, { status });
}
