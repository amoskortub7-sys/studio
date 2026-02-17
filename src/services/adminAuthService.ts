
'use server';

import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc, Timestamp, addDoc, collection } from 'firebase/firestore';

/**
 * Saves the generated Admin ID to the user's document.
 */
export async function saveAdminId(userId: string, adminId: string): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { adminId });
}

/**
 * Generates and saves a one-time password for admin verification and triggers the email.
 */
export async function requestAdminOtp(userId: string, email: string): Promise<void> {
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit OTP
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    adminOtp: otp,
    adminOtpExpires: Timestamp.fromDate(expiresAt),
  });

  // Trigger the email extension
  await addDoc(collection(db, 'mail'), {
    to: [email],
    message: {
      subject: 'Your VIMore Admin Verification Code',
      html: `
        <h1>VIMore Admin Access</h1>
        <p>Your one-time verification code is:</p>
        <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
        <p>This code will expire in 5 minutes. If you did not request this, please secure your account immediately.</p>
      `,
    },
  });
}

/**
 * Verifies the provided OTP against the stored value.
 */
export async function verifyAdminOtp(userId: string, otp: string): Promise<boolean> {
  const userRef = doc(db, 'users', userId);
  const userDoc = await getDoc(userRef);

  if (!userDoc.exists()) {
    return false;
  }

  const userData = userDoc.data();
  const now = new Date();
  const expiresAt = userData.adminOtpExpires?.toDate();

  if (userData.adminOtp === otp && expiresAt && now < expiresAt) {
    // Clear the OTP after successful verification for security
    await updateDoc(userRef, {
      adminOtp: null,
      adminOtpExpires: null,
    });
    return true;
  }

  return false;
}
