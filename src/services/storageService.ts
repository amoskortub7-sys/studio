
'use server';

import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { logApiUsage } from './usageLogService';

// Implementation of a file upload service using Firebase Storage.
export async function uploadFile(file: File, userId?: string): Promise<string> {
  console.log(`Uploading file: ${file.name} for user: ${userId}`);
  
  const filePath = `uploads/${userId || 'public'}/${uuidv4()}-${file.name}`;
  const storageRef = ref(storage, filePath);
  
  await logApiUsage('firebase_storage');
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);

  return downloadURL;
}
