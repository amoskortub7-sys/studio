
'use server';
import { databases, ID, DATABASE_ID, ERROR_LOGS_COLLECTION_ID } from '@/lib/appwrite';

export async function logError(error: any, context: object): Promise<void> {
  try {
    await databases.createDocument(
        DATABASE_ID,
        ERROR_LOGS_COLLECTION_ID,
        ID.unique(),
        {
          errorMessage: error.message,
          stackTrace: error.stack,
          context: JSON.stringify(context), // Store context as a JSON string
          status: 'new',
          timestamp: new Date().toISOString(),
        }
    );
  } catch (loggingError) {
    console.error("CRITICAL: Failed to log error to Appwrite.", loggingError);
  }
}
