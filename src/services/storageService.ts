
'use server';

import { storage } from '@/lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

export async function uploadFile(file: File, userId: string): Promise<string> {
  if (!storage) {
    throw new Error("Firebase Storage is not initialized. Please check your API keys.");
  }

  const fileId = uuidv4();
  const fileExtension = file.name.split('.').pop();
  const fileName = `${fileId}.${fileExtension}`;
  
  const storageRef = ref(storage, `uploads/${userId}/${fileName}`);

  await uploadBytes(storageRef, file);
  
  const downloadURL = await getDownloadURL(storageRef);
  
  return downloadURL;
}
