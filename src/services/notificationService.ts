
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, orderBy, getDocs, Timestamp } from 'firebase/firestore';
import type { AppNotification } from '@/lib/data';

export async function createWelcomeNotification(userId: string) {
    if (!db) throw new Error("Firestore not initialized.");

    const notificationData = {
        userId: userId,
        type: 'welcome',
        title: 'Welcome to VIMore! 🎉',
        body: 'We are excited to have you. Explore **features** and start connecting with others.',
        read: false,
        timestamp: Timestamp.now()
    };

    await addDoc(collection(db, 'notifications'), notificationData);
}

export async function getNotifications(userId: string): Promise<AppNotification[]> {
    if (!db) return [];
    
    const notificationsRef = collection(db, 'notifications');
    const q = query(notificationsRef, where('userId', '==', userId), orderBy('timestamp', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
}
