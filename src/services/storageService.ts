
'use server';

import { storage, ID, Permission, Role, STORAGE_BUCKET_ID_IMAGES, STORAGE_BUCKET_ID_VIDEOS, STORAGE_BUCKET_ID_AUDIO, STORAGE_BUCKET_ID_DOCUMENTS } from '@/lib/appwrite';

/**
 * Determines the correct Appwrite bucket ID based on the file's MIME type.
 * @param file The file to be uploaded.
 * @returns The appropriate bucket ID.
 */
function getBucketIdForFile(file: File): string {
    const type = file.type;
    if (type.startsWith('image/')) {
        return STORAGE_BUCKET_ID_IMAGES;
    }
    if (type.startsWith('video/')) {
        return STORAGE_BUCKET_ID_VIDEOS;
    }
    if (type.startsWith('audio/')) {
        return STORAGE_BUCKET_ID_AUDIO;
    }
    return STORAGE_BUCKET_ID_DOCUMENTS; // Default bucket for other file types
}

/**
 * Uploads a file to the appropriate Appwrite Storage bucket.
 * Note: For this to work, public read access needs to be enabled on the buckets,
 * or a more complex permission system needs to be implemented.
 * @param file The file to upload.
 * @param userId The ID of the user uploading the file, for permissioning (optional).
 * @returns The public URL of the uploaded file.
 */
export async function uploadFile(file: File, userId?: string): Promise<string> {
  console.log(`Uploading file: ${file.name} for user: ${userId}`);
  
  const bucketId = getBucketIdForFile(file);
  
  // Create a file in the Appwrite storage bucket.
  // The client-side SDK automatically handles chunking for large files.
  const fileRef = await storage.createFile(
    bucketId,
    ID.unique(), // Use Appwrite's ID generator for a unique file ID
    file,
    // Add permissions if a user is provided. This allows only the user to delete their file.
    userId ? [
        Permission.read(Role.any()), // Public read access
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId)),
    ] : undefined
  );

  // Get the public URL for the file.
  const fileUrl = storage.getFileView(bucketId, fileRef.$id);

  return fileUrl.href;
}
