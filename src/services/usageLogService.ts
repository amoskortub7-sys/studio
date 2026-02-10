
'use server';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

type ServiceName = 'Google AI' | 'Agora' | 'Firebase';

// Estimated costs (these are for demonstration and may not reflect actual pricing)
const COSTS = {
    'googleAI_text': 0.0005, // Estimated cost per text generation call
    'googleAI_image': 0.02,   // Estimated cost per image generation
    'agora_token': 0.001,      // Estimated cost for initiating a call (token generation)
    'firebase_storage': 0.000025, // Estimated cost per file upload operation
};

type OperationKey = keyof typeof COSTS;

export async function logApiUsage(operation: OperationKey): Promise<void> {
  if (!COSTS[operation]) {
    console.warn(`No cost defined for operation: ${operation}`);
    return;
  }

  let service: ServiceName;
  if (operation.startsWith('googleAI')) {
    service = 'Google AI';
  } else if (operation.startsWith('agora')) {
    service = 'Agora';
  } else {
    service = 'Firebase';
  }

  try {
    const usageLogsCollection = collection(db, 'apiUsageLogs');
    await addDoc(usageLogsCollection, {
      service,
      operation,
      cost: COSTS[operation],
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Failed to log API usage:", error);
    // We shouldn't block the user's action if logging fails.
  }
}
