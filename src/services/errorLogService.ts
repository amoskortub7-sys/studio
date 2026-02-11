
'use server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function logError(error: any, context: object): Promise<void> {
  try {
    const errorLogsCollection = collection(db, 'errorLogs');
    await addDoc(errorLogsCollection, {
      errorMessage: error.message,
      stackTrace: error.stack,
      context: context,
      status: 'new',
      timestamp: serverTimestamp(),
    });
  } catch (loggingError) {
    console.error("CRITICAL: Failed to log error to Firestore.", loggingError);
  }
}
