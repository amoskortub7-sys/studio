'use server';

import { RtcTokenBuilder, RtcRole } from 'agora-token';

export async function generateToken(channelName: string, uid: number) {
  const appId = process.env.AGORA_APP_ID;
  const appCertificate = process.env.AGORA_APP_CERTIFICATE;
  
  if (!appId || !appCertificate) {
    throw new Error('Agora App ID or Certificate is not configured in environment variables.');
  }

  const role = RtcRole.PUBLISHER;
  const expirationTimeInSeconds = 3600; // 1 hour
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

  // IMPORTANT: The uid must be a number for the token builder.
  // A value of 0 allows any user to join with the token.
  // For production, ensure a unique numeric UID is used for each user.
  const token = RtcTokenBuilder.buildTokenWithUid(
    appId,
    appCertificate,
    channelName,
    uid,
    role,
    privilegeExpiredTs
  );

  return token;
}
