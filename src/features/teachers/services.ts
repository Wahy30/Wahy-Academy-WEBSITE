import { db } from '@/firebase/firestore';
import {
  collection,
  getDocs,
  getDoc,
  query,
  orderBy,
  where,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
} from 'firebase/firestore';
import { logActivity } from '@/shared/services/activity-logs/activityLogs.service';
import type { Teacher } from './types';

const COLLECTIONS = {
  TEACHERS: 'teachers',
} as const;

export const getTeachers = async (): Promise<Teacher[]> => {
  const q = query(
    collection(db, COLLECTIONS.TEACHERS),
    orderBy('order', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Teacher);
};

export const getTeacherById = async (id: string): Promise<Teacher | null> => {
  try {
    const docRef = doc(db, COLLECTIONS.TEACHERS, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Teacher;
  } catch (error) {
    console.error('Error fetching teacher by ID:', error);
    return null;
  }
};

export const getFeaturedTeachers = async (): Promise<Teacher[]> => {
  const q = query(
    collection(db, COLLECTIONS.TEACHERS),
    where('isFeatured', '==', true)
  );
  const snap = await getDocs(q);
  const teachers = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Teacher);
  return teachers.sort((a, b) => (a.order || 0) - (b.order || 0));
};

export const addTeacher = async (
  data: Omit<Teacher, 'id'>,
  user: { id: string; name: string }
): Promise<string> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.TEACHERS), data);
  await logActivity({
    action: 'create',
    entity: 'teachers',
    userId: user.id,
    userName: user.name,
    newData: data,
  });
  return docRef.id;
};

export const updateTeacher = async (
  id: string,
  data: Partial<Teacher>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.TEACHERS, id);
  await updateDoc(docRef, data);
  await logActivity({
    action: 'update',
    entity: 'teachers',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: data,
  });
};

export const deleteTeacher = async (
  id: string,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.TEACHERS, id);
  await deleteDoc(docRef);
  await logActivity({
    action: 'delete',
    entity: 'teachers',
    userId: user.id,
    userName: user.name,
    previousData,
  });
};
