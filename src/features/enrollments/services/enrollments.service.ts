import { db } from '@/firebase/firestore';
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import type { CourseEnrollment, EnrollmentStatus } from '../types';
import { createAdminNotification } from '@/features/courses/services/notifications.service';

const ENROLLMENTS_COL = 'course_enrollments';

function toISO(val: any): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  return String(val);
}

export const submitEnrollment = async (data: Omit<CourseEnrollment, 'id' | 'status' | 'createdAt'>): Promise<string> => {
  const payload = {
    courseId: data.courseId || '',
    courseTitleAr: data.courseTitleAr || '',
    courseTitleEn: data.courseTitleEn || '',
    coursePrice: Number(data.coursePrice) || 0,
    courseCurrency: data.courseCurrency || 'ر.س',
    fullName: data.fullName || '',
    age: data.age || '',
    email: data.email || '',
    phone: data.phone || '',
    state: data.state || '',
    country: data.country || '',
    city: data.city || '',
    preferredTime: data.preferredTime || '',
    notes: data.notes || '',
    status: 'pending' as EnrollmentStatus,
    enrollmentType: data.enrollmentType || 'full',
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, ENROLLMENTS_COL), payload);

  // Send admin notification
  try {
    await createAdminNotification({
      type: 'review', // uses existing notification flow
      courseId: data.courseId,
      courseTitleAr: data.courseTitleAr || 'دورة تعليمية',
      courseTitleEn: data.courseTitleEn || 'Course',
      studentName: data.fullName,
      title: `تسجيل جديد في دورة: ${data.courseTitleAr || 'دورة تعليمية'}`,
      message: `الطالب ${data.fullName} (هاتف: ${data.phone}) سجل في دورة ${data.courseTitleAr}`,
    });
  } catch (err) {
    console.error('Failed to trigger admin notification for enrollment:', err);
  }

  return docRef.id;
};

export const getEnrollments = async (): Promise<CourseEnrollment[]> => {
  const snap = await getDocs(collection(db, ENROLLMENTS_COL));
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as CourseEnrollment));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const updateEnrollmentStatus = async (id: string, status: EnrollmentStatus): Promise<void> => {
  await updateDoc(doc(db, ENROLLMENTS_COL, id), {
    status,
    updatedAt: new Date().toISOString(),
  });
};

export const deleteEnrollment = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, ENROLLMENTS_COL, id));
};
