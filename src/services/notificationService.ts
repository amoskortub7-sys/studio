
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { User, WelcomeNotification } from '@/lib/data';

const welcomeTitle = "Your VIMore Adventure Begins! 🚀";
const welcomeBody = "Welcome to the VIMore family! We're thrilled to have you. Here's a quick quest to get you started:\n\n🧭 **Explore Your World:** Dive into the feed and see what's happening.\n✨ **Share Your Spark:** Create your first post—a photo, a video, or just your thoughts.\n🤝 **Build Your Crew:** Find and follow friends or discover amazing new creators.\n\nWant to learn more? Check out **How VIMore Works** from the application menu!\n\nReady to make your mark? Let's go!";


export async function createWelcomeNotification(userId: string): Promise<string> {
    const notificationsCol = collection(db, 'notifications');
    
    const notificationData: Omit<WelcomeNotification, 'id' | 'timestamp' | 'read'> & { userId: string } = {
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
