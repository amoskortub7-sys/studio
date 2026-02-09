
'use server';

export async function confirmPayoutVerification(token: string): Promise<{ success: boolean; message: string }> {
  console.log(`(Mock) Verifying payout token: ${token}`);
  if (token === 'valid-token') {
    return { success: true, message: 'Your payout settings have been confirmed successfully.' };
  } else {
    return { success: false, message: 'This verification link is invalid or has expired.' };
  }
}
