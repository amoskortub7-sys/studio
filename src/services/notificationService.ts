
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, orderBy, getDocs, Timestamp, doc, writeBatch } from 'firebase/firestore';
import type { AppNotification, User, Post, Album, Comment } from '@/lib/data';

async function createNotification(notification: Omit<AppNotification, 'id'>) {
    if (!db) throw new Error("Firestore not initialized.");
    // Sanitize user objects before storing
    const sanitizeUser = (user: User) => ({
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
    });

    let sanitizedNotification: any = { ...notification };
    if ('user' in sanitizedNotification) {
        sanitizedNotification.user = sanitizeUser(sanitizedNotification.user);
    }
    if ('artist' in sanitizedNotification) {
        sanitizedNotification.artist = sanitizeUser(sanitizedNotification.artist);
    }

    await addDoc(collection(db, 'notifications'), sanitizedNotification);
}

export async function createWelcomeNotification(userId: string) {
    if (!db) throw new Error("Firestore not initialized.");

    const notificationData: Omit<AppNotification, 'id'> = {
        userId: userId,
        type: 'welcome',
        title: 'Welcome to VIMore! 🎉',
        body: 'We are excited to have you. Explore **features** and start connecting with others.',
        read: false,
        timestamp: Timestamp.now()
    };

    await addDoc(collection(db, 'notifications'), notificationData);
}

export async function createFollowNotification(follower: User, followedUserId: string) {
    await createNotification({
        userId: followedUserId,
        type: 'follow',
        user: follower,
        read: false,
        timestamp: Timestamp.now()
    } as Omit<AppNotification, 'id'>);
}

export async function createLikeNotification(liker: User, post: Post) {
    if (liker.id === post.author.id) return; // Don't notify on own post
    await createNotification({
        userId: post.author.id,
        type: 'like',
        user: liker,
        post: { id: post.id, content: post.content, images: post.images } as Post, // Store a subset of post data
        read: false,
        timestamp: Timestamp.now()
    } as Omit<AppNotification, 'id'>);
}

export async function createCommentNotification(commenter: User, post: Post, comment: string) {
    if (commenter.id === post.author.id) return; // Don't notify on own post
    await createNotification({
        userId: post.author.id,
        type: 'comment',
        user: commenter,
        post: { id: post.id, content: post.content, images: post.images } as Post,
        comment: comment,
        read: false,
        timestamp: Timestamp.now()
    } as Omit<AppNotification, 'id'>);
}


export async function createMentionNotification(mentioner: User, mentionedUsername: string, post: Post) {
    if (!db) return;
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', mentionedUsername));
    const userSnap = await getDocs(q);
    
    if (!userSnap.empty) {
        const mentionedUser = userSnap.docs[0];
        if (mentioner.id === mentionedUser.id) return; // Don't notify on self-mention

        await createNotification({
            userId: mentionedUser.id,
            type: 'mention',
            user: mentioner,
            post: { id: post.id, content: post.content, images: post.images } as Post,
            read: false,
            timestamp: Timestamp.now()
        } as Omit<AppNotification, 'id'>);
    }
}

export async function createNewReleaseNotification(artist: User, album: Album) {
    if (!db) return;
    // Get all followers of the artist
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('followingIds', 'array-contains', artist.id));
    const followersSnap = await getDocs(q);

    if (followersSnap.empty) return;

    // Create a batch write to add notifications for all followers
    const batch = writeBatch(db);
    const notificationsRef = collection(db, 'notifications');
    
    followersSnap.forEach(followerDoc => {
        const followerId = followerDoc.id;
        const notification: Omit<AppNotification, 'id'> = {
            userId: followerId,
            type: 'new_release',
            artist: artist,
            album: { id: album.id, title: album.title, cover: album.cover } as Album,
            read: false,
            timestamp: Timestamp.now()
        };
        const newNotifRef = doc(notificationsRef);
        batch.set(newNotifRef, notification);
    });

    await batch.commit();
}


export async function getNotifications(userId: string): Promise<AppNotification[]> {
    if (!db) return [];
    
    const notificationsRef = collection(db, 'notifications');
    const q = query(notificationsRef, where('userId', '==', userId), orderBy('timestamp', 'desc'));

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AppNotification));
}

export async function createAnnouncement(message: string, target: string) {
    if (!db) throw new Error("Firestore not initialized.");
    
    let usersQuery;
    const usersRef = collection(db, 'users');

    // Firestore has limitations on complex queries. '!=' and multiple inequalities on different fields are not supported.
    // For a production app, this would require a more robust solution, possibly denormalizing data (e.g., an 'isAdmin' field) or using a search service.
    // For this demonstration, we'll handle the targets with queries Firestore supports well.
    switch(target) {
        case 'creators_top':
            usersQuery = query(usersRef, where('followers', '>', 50000)); // Assuming role='artist' is implicit or not strictly needed for this example
            break;
        case 'creators_growing':
            usersQuery = query(usersRef, where('followers', '>=', 1000), where('followers', '<=', 50000));
            break;
        case 'users_new':
            usersQuery = query(usersRef, where('followers', '<', 1000));
            break;
        case 'admins':
             // This is a simplified query. A robust solution would query for each admin role and superadmin status.
            usersQuery = query(usersRef, where('adminRole', 'in', ['financial', 'moderator']));
            break;
        case 'all':
        default:
            // WARNING: Querying all users is not scalable and can be expensive.
            // This is for demonstration purposes only. Use with caution in production.
            usersQuery = query(usersRef); 
            break;
    }

    const usersSnap = await getDocs(usersQuery);
    if (usersSnap.empty) {
        console.log(`No users found for target: ${target}`);
        return;
    }

    const batch = writeBatch(db);
    const notificationsRef = collection(db, 'notifications');
    
    usersSnap.forEach(userDoc => {
        const notificationData = {
            userId: userDoc.id,
            type: 'welcome', // Re-using 'welcome' type for its structure (title + body)
            title: 'Platform Announcement',
            body: message,
            read: false,
            timestamp: Timestamp.now()
        };
        const newNotifRef = doc(notificationsRef);
        batch.set(newNotifRef, notificationData);
    });

    await batch.commit();
}
