
'use server';
import { type User, type Message, type Conversation, type CallSession } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';
import { databases, storage, ID, Query, DATABASE_ID, CONVERSATIONS_COLLECTION_ID, MESSAGES_COLLECTION_ID, CALLS_COLLECTION_ID, Permission, Role } from '@/lib/appwrite';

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
    
    let finalMessageData = { ...message };

    // Handle image/video/audio uploads from data URL
    const handleUpload = async (dataUrl: string, bucketId: string, extension: string) => {
        const blob = dataURLtoBlob(dataUrl);
        const file = new File([blob], `upload.${extension}`, { type: blob.type });
        const fileRef = await storage.createFile(bucketId, ID.unique(), file);
        return storage.getFileView(bucketId, fileRef.$id).href;
    }

    // TODO: Need to create buckets in Appwrite console
    // if (message.image && message.image.imageUrl.startsWith('data:')) {
    //     const imageUrl = await handleUpload(message.image.imageUrl, 'messages_images', 'jpg');
    //     finalMessageData.image = { ...message.image, imageUrl };
    // }
    // if (message.video && message.video.startsWith('data:')) {
    //     finalMessageData.video = await handleUpload(message.video, 'messages_videos', 'webm');
    // }
    // if (message.voiceMemo && message.voiceMemo.src.startsWith('data:')) {
    //      const voiceUrl = await handleUpload(message.voiceMemo.src, 'messages_audio', 'wav');
    //      finalMessageData.voiceMemo = { ...message.voiceMemo, src: voiceUrl };
    // }
    
    const conversationDoc = await databases.getDocument(DATABASE_ID, CONVERSATIONS_COLLECTION_ID, conversationId);
    const participantIds = conversationDoc.participantIds as string[];

    if (!participantIds || participantIds.length === 0) {
      throw new Error('Conversation has no participants to set permissions for.');
    }

    // Messages should be readable by all participants, but only updatable/deletable by the sender.
    const permissions = participantIds.map(id => Permission.read(Role.user(id)));
    if (message.sender?.id) {
        permissions.push(Permission.update(Role.user(message.sender.id)));
        permissions.push(Permission.delete(Role.user(message.sender.id)));
    }


    const messageDocRef = await databases.createDocument(DATABASE_ID, MESSAGES_COLLECTION_ID, ID.unique(), {
        conversationId,
        ...finalMessageData,
        timestamp: new Date().toISOString(),
        status: 'sent',
        reactions: []
    }, permissions);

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
    await databases.updateDocument(DATABASE_ID, CONVERSATIONS_COLLECTION_ID, conversationId, {
        lastMessageContent,
        lastMessageTimestamp: new Date().toISOString()
    });

    return messageDocRef.$id;
}

export async function createConversationInDb(participants: User[], groupName?: string): Promise<string> {
    const participantIds = participants.map(p => p.id).sort();
    
    if (participants.length === 2) {
        const response = await databases.listDocuments(DATABASE_ID, CONVERSATIONS_COLLECTION_ID, [
            Query.equal('type', 'direct'),
            Query.equal('participantIds', participantIds)
        ]);
        if (response.documents.length > 0) {
            return response.documents[0].$id;
        }
    }
    
    const participantObjects = participants.map(p => ({
        id: p.id,
        name: p.name,
        username: p.username,
        avatarUrl: p.avatarUrl
    }));

    const newConvoData: any = {
        type: participants.length > 2 ? 'group' : 'direct',
        participants: participantObjects,
        participantIds: participantIds,
        lastMessageTimestamp: new Date().toISOString(),
    };

    const permissions = participantIds.flatMap(id => [
        Permission.read(Role.user(id)),
        Permission.update(Role.user(id)), // Allows changing group name, etc.
    ]);
    
    if (participants.length > 2) {
        newConvoData.name = groupName || 'New Group';
        const adminId = participants[0].id; // Creator is the first admin
        newConvoData.adminIds = [adminId];
        // Allow admins to delete the group chat
        permissions.push(Permission.delete(Role.user(adminId)));
    }

    const docRef = await databases.createDocument(DATABASE_ID, CONVERSATIONS_COLLECTION_ID, ID.unique(), newConvoData, permissions);
    return docRef.$id;
}

// NOTE: Agora token generation is a server-side operation.
// This function needs to be moved to an Appwrite Function for security.
// The client should call the function to get the token.
// For now, this part of the migration is on hold.
export async function createCallSession(caller: User, receiver: User, type: 'audio' | 'video', conversationId: string): Promise<string> {
    console.warn("Call session creation is not securely implemented. Move token generation to a server function.");
    
    const callData: Omit<CallSession, 'id' | 'token'> = {
        channelName: conversationId,
        caller: { id: caller.id, name: caller.name, avatarUrl: caller.avatarUrl },
        receiver: { id: receiver.id, name: receiver.name, avatarUrl: receiver.avatarUrl },
        status: 'ringing',
        type,
        createdAt: new Date(),
    };
    
    const permissions = [
        Permission.read(Role.user(caller.id)),
        Permission.read(Role.user(receiver.id)),
        Permission.update(Role.user(caller.id)),
        Permission.update(Role.user(receiver.id)),
    ];

    const callDocRef = await databases.createDocument(DATABASE_ID, CALLS_COLLECTION_ID, ID.unique(), callData, permissions);
    return callDocRef.$id;
}

export async function updateCallSessionStatus(sessionId: string, status: CallSession['status']) {
    await databases.updateDocument(DATABASE_ID, CALLS_COLLECTION_ID, sessionId, { status });
}
