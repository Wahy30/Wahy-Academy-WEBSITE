import { db } from '@/firebase/firestore';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

export interface AdminNotification {
  id: string;
  type: 'review' | 'question';
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
  studentName?: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const NOTIFICATIONS_COL = 'admin_notifications';

function toISO(val: any): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  return String(val);
}

export const createAdminNotification = async (data: {
  type: 'review' | 'question';
  courseId: string;
  courseTitleAr?: string;
  courseTitleEn?: string;
  studentName?: string;
  title: string;
  message: string;
}): Promise<string> => {
  const payload = {
    type: data.type,
    courseId: data.courseId || '',
    courseTitleAr: data.courseTitleAr || '',
    courseTitleEn: data.courseTitleEn || '',
    studentName: data.studentName || '',
    title: data.title || '',
    message: data.message || '',
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, NOTIFICATIONS_COL), payload);
  return docRef.id;
};

// Realtime Listener for Instant Notifications
export const subscribeAdminNotifications = (
  callback: (notifications: AdminNotification[]) => void
) => {
  const colRef = collection(db, NOTIFICATIONS_COL);
  return onSnapshot(
    colRef,
    (snap) => {
      const items: AdminNotification[] = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
        createdAt: toISO(d.data().createdAt),
      } as AdminNotification));

      // Sort client-side by date descending
      items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(items);
    },
    (err) => {
      console.error('Error listening to admin notifications:', err);
    }
  );
};

export const markNotificationAsRead = async (id: string): Promise<void> => {
  await updateDoc(doc(db, NOTIFICATIONS_COL, id), {
    isRead: true,
  });
};
