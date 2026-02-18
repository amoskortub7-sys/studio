
'use server';

import { databases, ID, Query, DATABASE_ID, USERS_COLLECTION_ID } from '@/lib/appwrite';
// The mail collection is not a standard Appwrite feature, this would need to be implemented via a function.
// For now, we will assume a 'mail' collection exists for the trigger.
const MAIL_COLLECTION_ID = 'mail'; // Assuming this ID exists in your Appwrite project

/**
 * Saves the generated Admin ID to the user's document.
 */
export async function saveAdminId(userId: string, adminId: string): Promise<void> {
  await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, { adminId });
}

/**
 * Generates and saves a one-time password for admin verification and triggers the email.
 */
export async function requestAdminOtp(userId: string, email: string): Promise<void> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 minutes from now

  await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, {
    adminOtp: otp,
    adminOtpExpires: expiresAt,
  });

  // Trigger an email. In a real Appwrite setup, this is best handled by a server-side function
  // that listens for user updates. For this migration, we'll simulate the "Trigger Email" extension
  // by creating a document in a 'mail' collection.
  try {
    await databases.createDocument(DATABASE_ID, MAIL_COLLECTION_ID, ID.unique(), {
        to: [email],
        subject: 'Your VIMore Admin Verification Code',
        body: `
            <h1>VIMore Admin Access</h1>
            <p>Your one-time verification code is:</p>
            <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
            <p>This code will expire in 5 minutes. If you did not request this, please secure your account immediately.</p>
        `,
    });
  } catch (e) {
      console.warn("Mail collection not found. This is expected if you haven't set up the 'mail' collection and Appwrite function for sending emails. The OTP is still generated and stored in the user document.");
  }
}

/**
 * Verifies the provided OTP against the stored value.
 */
export async function verifyAdminOtp(userId: string, otp: string): Promise<boolean> {
  const userDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, userId);

  if (!userDoc) {
    return false;
  }

  const now = new Date();
  const expiresAt = userDoc.adminOtpExpires ? new Date(userDoc.adminOtpExpires as string) : null;

  if (userDoc.adminOtp === otp && expiresAt && now < expiresAt) {
    // Clear the OTP after successful verification for security
    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, {
      adminOtp: null,
      adminOtpExpires: null,
    });
    return true;
  }

  return false;
}
