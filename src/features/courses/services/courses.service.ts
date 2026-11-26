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
import type { FullCourse } from '../types/course.types';

const COLLECTIONS = {
  COURSES: 'courses',
} as const;

export const getCourses = async (): Promise<FullCourse[]> => {
  const q = query(
    collection(db, COLLECTIONS.COURSES),
    orderBy('order', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as FullCourse);
};

export const getCourseById = async (id: string): Promise<FullCourse | null> => {
  try {
    const docRef = doc(db, COLLECTIONS.COURSES, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as FullCourse;
  } catch (error) {
    console.error('Error fetching course by ID:', error);
    return null;
  }
};

export const getCourseBySlug = async (slug: string): Promise<FullCourse | null> => {
  try {
    const q = query(
      collection(db, COLLECTIONS.COURSES),
      where('slug', '==', slug)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as FullCourse;
  } catch (error) {
    console.error('Error fetching course by slug:', error);
    return null;
  }
};

export const getFeaturedCourses = async (): Promise<FullCourse[]> => {
  const q = query(
    collection(db, COLLECTIONS.COURSES),
    where('isFeatured', '==', true)
  );
  const snap = await getDocs(q);
  const courses = snap.docs
    .map((d) => ({ id: d.id, ...d.data() }) as FullCourse)
    .filter((c) => c.status === 'published'); // Exclude drafts from public featured sections
  return courses.sort((a, b) => (a.order || 0) - (b.order || 0));
};

export const addCourse = async (
  data: Omit<FullCourse, 'id'>,
  user: { id: string; name: string }
): Promise<string> => {
  const payload = {
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const docRef = await addDoc(collection(db, COLLECTIONS.COURSES), payload);
  await logActivity({
    action: 'create',
    entity: 'courses',
    userId: user.id,
    userName: user.name,
    newData: payload,
  });
  return docRef.id;
};

export const updateCourse = async (
  id: string,
  data: Partial<FullCourse>,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const payload = {
    ...data,
    updatedAt: new Date().toISOString(),
  };
  const docRef = doc(db, COLLECTIONS.COURSES, id);
  await updateDoc(docRef, payload);
  await logActivity({
    action: 'update',
    entity: 'courses',
    userId: user.id,
    userName: user.name,
    previousData,
    newData: payload,
  });
};

export const deleteCourse = async (
  id: string,
  user: { id: string; name: string },
  previousData?: any
): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.COURSES, id);
  await deleteDoc(docRef);
  await logActivity({
    action: 'delete',
    entity: 'courses',
    userId: user.id,
    userName: user.name,
    previousData,
  });
};
