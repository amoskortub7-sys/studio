
'use server';

export type ApiCostSummary = {
  today: {
    'Anthropic': number;
    'Appwrite': number;
    'Total': number;
  };
  thisMonth: {
    'Anthropic': number;
    'Appwrite': number;
    'Total': number;
  };
};

export async function getApiCostSummary(): Promise<ApiCostSummary> {
  // This service is temporarily disabled as the previous logging mechanism was tied to Firebase.
  // A new logging mechanism would need to be built for Appwrite and Anthropic.
  // For now, we return zero values to keep the dashboard functional.
  
  const summary: ApiCostSummary = {
    today: { 'Anthropic': 0, 'Appwrite': 0, 'Total': 0 },
    thisMonth: { 'Anthropic': 0, 'Appwrite': 0, 'Total': 0 },
  };
  
  return summary;
}
