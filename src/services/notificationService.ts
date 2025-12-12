
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { User, WelcomeNotification } from '@/lib/data';

const welcomeTitle = "Welcome to VIMore! 🎉";
const welcomeBody = "We're so glad you're here. Here are a few things you can do to get started:\n\n- **Discover** new content in your feed.\n- **Create** your first post.\n- **Find** and follow friends.";


export async function createWelcomeNotification(userId: string): Promise<string> {
    const notificationsCol = collection(db, 'notifications');
    
    const notificationData: Omit<WelcomeNotification, 'id' | 'timestamp' | 'read'> = {
        type: 'welcome',
        userId: userId,
        title: welcomeTitle,
        body: welcomeBody,
    };
    
    const docRef = await addDoc(notificationsCol, {
        ...notificationData,
        timestamp: serverTimestamp(),
        read: false,
    });
    
    return docRef.id;
}
