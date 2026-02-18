
'use server';
import { type User, type Message, type Conversation, type CallSession } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, writeBatch, arrayUnion, getDoc, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { RtcTokenBuilder, RtcRole } from 'agora-token';

function dataURLtoBlob(dataurl: string): Blob {
    const arr = dataurl.split(',');
    if (arr.length < 2) {
        throw new Error('Invalid data URL');
    }
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL: mime type not found');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}


export async function sendMessageToDb(conversationId: string, message: Partial<Omit<Message, 'id' | 'timestamp' | 'status' | 'reactions'>>): Promise<string> {
    const conversationRef = doc(db, 'conversations', conversationId);
    const messagesCollectionRef = collection(conversationRef, 'messages');
    
    let finalMessageData = { ...message };

    // Handle image uploads from data URL
    if (message.image && message.image.imageUrl.startsWith('data:')) {
        const imageRef = ref(storage, `messages/${conversationId}/${uuidv4()}`);
        await uploadString(imageRef, message.image.imageUrl, 'data_url');
        const imageUrl = await getDownloadURL(imageRef);
        finalMessageData.image = { ...message.image, imageUrl };
    }

    // Handle video uploads from data URL
    if (message.video && message.video.startsWith('data:')) {
        const videoRef = ref(storage, `messages/${conversationId}/${uuidv4()}`);
        await uploadString(videoRef, message.video, 'data_url');
        const videoUrl = await getDownloadURL(videoRef);
        finalMessageData.video = videoUrl;
    }
    
    // Handle voice memo uploads from data URL
    if (message.voiceMemo && message.voiceMemo.src.startsWith('data:')) {
        const voiceRef = ref(storage, `messages/${conversationId}/${uuidv4()}.wav`);
        await uploadString(voiceRef, message.voiceMemo.src, 'data_url');
        const voiceUrl = await getDownloadURL(voiceRef);
        finalMessageData.voiceMemo = { ...message.voiceMemo, src: voiceUrl };
    }

    const messageDocRef = await addDoc(messagesCollectionRef, {
        ...finalMessageData,
        timestamp: serverTimestamp(),
        status: 'sent',
        reactions: []
    });

    let lastMessageContent = 'Message';
    if (message.content) {
        lastMessageContent = message.content;
    } else if (message.image) {
        lastMessageContent = 'Photo';
    } else if (message.video) {
        lastMessageContent = 'Video';
    } else if (message.voiceMemo) {
        lastMessageContent = 'Voice Note';
    } else if (message.document) {
        lastMessageContent = 'Document';
    }


    // Update the conversation's last message info
    await updateDoc(conversationRef, {
        lastMessageContent,
        lastMessageTimestamp: serverTimestamp()
    });

    return messageDocRef.id;
}

export async function createConversationInDb(participants: User[], groupName?: string): Promise<string> {
    const conversationsCollection = collection(db, 'conversations');
    
    const participantIds = participants.map(p => p.id).sort();
    
    if (participants.length === 2) {
        // Check if a conversation already exists
        const q = query(
            conversationsCollection, 
            where('type', '==', 'direct'), 
            where('participantIds', '==', participantIds)
        );
        const existingConvos = await getDocs(q);
        if (!existingConvos.empty) {
            return existingConvos.docs[0].id;
        }
    }
    
    const participantObjects = participants.map(p => ({
        id: p.id,
        name: p.name,
        username: p.username,
        avatarUrl: p.avatarUrl
    }));

    const newConvoData: Omit<Conversation, 'id'| 'messages' | 'unreadCount'> = {
        type: participants.length > 2 ? 'group' : 'direct',
        participants: participantObjects,
        participantIds: participantIds,
        lastMessageTimestamp: serverTimestamp(),
    };
    
    if (participants.length > 2) {
        newConvoData.name = groupName || 'New Group';
        newConvoData.adminIds = [participantIds[0]]; // Assume creator is admin
    }

    const docRef = await addDoc(conversationsCollection, newConvoData);
    return docRef.id;
}


export async function createCallSession(caller: User, receiver: User, type: 'audio' | 'video', conversationId: string): Promise<string> {
    const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID;
    const appCertificate = process.env.AGORA_APP_CERTIFICATE;

    if (!appId || !appCertificate) {
        throw new Error("Agora credentials not configured on the server.");
    }
    
    const channelName = conversationId;
    const uid = 0; // Or a specific user ID if you have that logic
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600; // 1 hour
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    const token = RtcTokenBuilder.buildTokenWithUid(appId, appCertificate, channelName, uid, role, privilegeExpiredTs);
    
    const callData: Omit<CallSession, 'id'> = {
        channelName,
        caller: { id: caller.id, name: caller.name, avatarUrl: caller.avatarUrl },
        receiver: { id: receiver.id, name: receiver.name, avatarUrl: receiver.avatarUrl },
        status: 'ringing',
        type,
        createdAt: new Date(),
        token,
    };
    
    const callDocRef = await addDoc(collection(db, 'calls'), callData);
    return callDocRef.id;
}

export async function updateCallSessionStatus(sessionId: string, status: CallSession['status']) {
    const callRef = doc(db, 'calls', sessionId);
    await updateDoc(callRef, { status });
}
