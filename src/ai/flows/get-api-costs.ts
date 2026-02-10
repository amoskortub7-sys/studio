
'use server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, Timestamp, orderBy } from 'firebase/firestore';

export type ApiCostSummary = {
  today: {
    'Google AI': number;
    'Agora': number;
    'Firebase': number;
    'Total': number;
  };
  thisMonth: {
    'Google AI': number;
    'Agora': number;
    'Firebase': number;
    'Total': number;
  };
};

export async function getApiCostSummary(): Promise<ApiCostSummary> {
  const usageLogsRef = collection(db, 'apiUsageLogs');
  const now = new Date();
  
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Queries
  const todayQuery = query(usageLogsRef, where('timestamp', '>=', Timestamp.fromDate(startOfToday)));
  const thisMonthQuery = query(usageLogsRef, where('timestamp', '>=', Timestamp.fromDate(startOfThisMonth)));

  const [todaySnapshot, thisMonthSnapshot] = await Promise.all([
    getDocs(todayQuery),
    getDocs(thisMonthQuery)
  ]);
  
  const summary: ApiCostSummary = {
    today: { 'Google AI': 0, 'Agora': 0, 'Firebase': 0, 'Total': 0 },
    thisMonth: { 'Google AI': 0, 'Agora': 0, 'Firebase': 0, 'Total': 0 },
  };

  // Process today's logs
  todaySnapshot.forEach(doc => {
    const log = doc.data();
    if (log.service && log.cost) {
      summary.today[log.service as keyof typeof summary.today] += log.cost;
      summary.today.Total += log.cost;
    }
  });

  // Process this month's logs
  thisMonthSnapshot.forEach(doc => {
    const log = doc.data();
    if (log.service && log.cost) {
      summary.thisMonth[log.service as keyof typeof summary.thisMonth] += log.cost;
      summary.thisMonth.Total += log.cost;
    }
  });
  
  return summary;
}
