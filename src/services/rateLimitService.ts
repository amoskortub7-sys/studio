
'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, limit, getDocs, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';

type ActionType = 'create_post' | 'add_comment';

const RATE_LIMIT_RULES = {
    create_post: { limit: 2, period: 60 }, // 2 posts per 60 seconds
    add_comment: { limit: 5, period: 60 }, // 5 comments per 60 seconds
};

export async function checkAndRecordAction(userId: string, actionType: ActionType) {
    if (!db) throw new Error("Firestore not initialized.");

    const { limit: actionLimit, period } = RATE_LIMIT_RULES[actionType];
    const now = Timestamp.now();
    const periodAgo = Timestamp.fromMillis(now.toMillis() - period * 1000);

    const activityLogRef = collection(db, 'users', userId, 'activity_logs');

    // Check recent actions
    const q = query(
        activityLogRef,
        where('actionType', '==', actionType),
        where('timestamp', '>=', periodAgo),
        orderBy('timestamp', 'desc'),
        limit(actionLimit)
    );

    const snapshot = await getDocs(q);

    if (snapshot.size >= actionLimit) {
        const firstActionTime = snapshot.docs[snapshot.docs.length - 1].data().timestamp;
        const timeSinceFirstAction = (now.toMillis() - firstActionTime.toMillis()) / 1000;
        if (timeSinceFirstAction < period) {
            throw new Error(`You're doing that too fast. Please try again in a moment.`);
        }
    }

    // Record the new action
    await addDoc(activityLogRef, {
        userId,
        actionType,
        timestamp: serverTimestamp(),
    });
}
