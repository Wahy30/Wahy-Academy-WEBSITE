import { db } from '@/firebase/firestore';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  Timestamp,
} from 'firebase/firestore';
import { createAdminNotification } from '@/features/courses/services/notifications.service';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

const CONTACT_MESSAGES_COL = 'contact_messages';

function toISO(val: any): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  return String(val);
}

export const submitContactMessage = async (data: {
  name: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
}): Promise<string> => {
  const payload = {
    name: data.name || '',
    email: data.email || '',
    phone: data.phone || '',
    subject: data.subject || 'استفسار عام',
    message: data.message || '',
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, CONTACT_MESSAGES_COL), payload);

  // Trigger admin notification
  try {
    await createAdminNotification({
      type: 'question',
      courseId: '',
      courseTitleAr: '',
      courseTitleEn: '',
      studentName: data.name,
      title: `رسالة تواصل جديدة من: ${data.name}`,
      message: `رسالة من ${data.name} (${data.email}): "${data.message.substring(0, 50)}..."`,
    });
  } catch (err) {
    console.error('Failed to notify admin of contact message:', err);
  }

  return docRef.id;
};

export const getContactMessages = async (): Promise<ContactMessage[]> => {
  const snap = await getDocs(collection(db, CONTACT_MESSAGES_COL));
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as ContactMessage));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const markMessageAsRead = async (id: string): Promise<void> => {
  await updateDoc(doc(db, CONTACT_MESSAGES_COL, id), {
    isRead: true,
  });
};

export const deleteContactMessage = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, CONTACT_MESSAGES_COL, id));
};
