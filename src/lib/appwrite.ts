import { Client, Account, Databases, Storage, ID, Query } from 'appwrite';

const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!;

const client = new Client()
    .setEndpoint(endpoint)
    .setProject(projectId);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export { ID, Query };

// --- Appwrite Configuration ---
// You will need to create these in your Appwrite console
// and add the IDs to your .env.local file.

export const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;

// Collection IDs
export const USERS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;
export const POSTS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_POSTS_COLLECTION_ID!;
export const TRANSACTIONS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_TRANSACTIONS_COLLECTION_ID!;
export const CONVERSATIONS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_CONVERSATIONS_COLLECTION_ID!;
export const ERROR_LOGS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_ERROR_LOGS_COLLECTION_ID!;
export const COMMENTS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_COMMENTS_COLLECTION_ID!;
export const NOTIFICATIONS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_NOTIFICATIONS_COLLECTION_ID!;


// Storage Bucket IDs
export const STORAGE_BUCKET_ID_IMAGES = process.env.NEXT_PUBLIC_APPWRITE_IMAGES_BUCKET_ID!;
export const STORAGE_BUCKET_ID_VIDEOS = process.env.NEXT_PUBLIC_APPWRITE_VIDEOS_BUCKET_ID!;
export const STORAGE_BUCKET_ID_AUDIO = process.env.NEXT_PUBLIC_APPWRITE_AUDIO_BUCKET_ID!;
export const STORAGE_BUCKET_ID_DOCUMENTS = process.env.NEXT_PUBLIC_APPWRITE_DOCUMENTS_BUCKET_ID!;


// --- Helper Functions ---
/**
 * Generates a public URL for a file in Appwrite Storage.
 * @param bucketId The ID of the storage bucket.
 * @param fileId The ID of the file.
 * @returns A URL object for the file.
 */
export const getFileUrl = (bucketId: string, fileId: string): URL => {
  if (!bucketId || !fileId) {
    // Return a placeholder or handle the error as appropriate
    return new URL('https://picsum.photos/seed/placeholder/200/200');
  }
  return storage.getFileView(bucketId, fileId);
};


export default client;
