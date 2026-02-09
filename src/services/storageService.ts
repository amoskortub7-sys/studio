
'use server';

// Mock implementation of a file upload service.
export async function uploadFile(file: File, userId?: string): Promise<string> {
  console.log(`(Mock) Uploading file: ${file.name} for user: ${userId}`);
  
  // Simulate upload delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Return a placeholder image URL from an external service
  const randomId = Math.floor(Math.random() * 1000);
  return `https://picsum.photos/seed/${randomId}/600/400`;
}
