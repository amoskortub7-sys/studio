'use server';

// This service has been deprecated as part of the migration from Agora to Firebase.
// A new video calling solution will be implemented using a different technology.

export async function generateAgoraToken(channelName: string, uid: number) {
  throw new Error("Agora service is deprecated.");
}
