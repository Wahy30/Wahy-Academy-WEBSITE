import { db } from '@/firebase/firestore';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export interface ActivityLog {
  action: 'create' | 'update' | 'delete' | 'reorder';
  entity: string; // e.g., 'statistics', 'settings/general', 'hero'
  userId: string;
  userName: string;
  timestamp: any;
  previousData?: any;
  newData?: any;
}

export const logActivity = async (
  log: Omit<ActivityLog, 'timestamp'>
): Promise<void> => {
  try {
    const logsRef = collection(db, 'activityLogs');
    await addDoc(logsRef, {
      ...log,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
