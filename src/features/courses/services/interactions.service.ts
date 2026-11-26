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
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import type { CourseSubmittedReview, CourseSubmittedQuestion } from '../types/interactions.types';
import { createAdminNotification } from './notifications.service';

const REVIEWS_COL = 'course_submitted_reviews';
const QUESTIONS_COL = 'course_submitted_questions';

// ─── helper to safely convert Timestamp or string to ISO string ─────────────
function toISO(val: any): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  return String(val);
}

// ═══════════════════════════════════════════════════════════════════════════
// REVIEWS
// ═══════════════════════════════════════════════════════════════════════════

export const submitCourseReview = async (data: {
  courseId: string;
  courseTitleAr?: string;
  courseTitleEn?: string;
  studentName: string;
  rating: number;
  comment: string;
}): Promise<string> => {
  const reviewPayload = {
    courseId: data.courseId || '',
    courseTitleAr: data.courseTitleAr || '',
    courseTitleEn: data.courseTitleEn || '',
    studentName: data.studentName || '',
    rating: Number(data.rating) || 5,
    comment: data.comment || '',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, REVIEWS_COL), reviewPayload);

  // Create notification for admin
  try {
    await createAdminNotification({
      type: 'review',
      courseId: data.courseId,
      courseTitleAr: data.courseTitleAr || 'دورة تعليمية',
      courseTitleEn: data.courseTitleEn || 'Course',
      studentName: data.studentName,
      title: `تقييم جديد على دورة: ${data.courseTitleAr || 'دورة تعليمية'}`,
      message: `${data.studentName} قام بإضافة تقييم (${data.rating} نجوم): "${(data.comment || '').substring(0, 50)}..."`,
    });
  } catch (err) {
    console.error('Failed to create notification for review:', err);
  }

  return docRef.id;
};

export const submitCourseQuestion = async (data: {
  courseId: string;
  courseTitleAr?: string;
  courseTitleEn?: string;
  questionOriginal: string;
}): Promise<string> => {
  const questionPayload = {
    courseId: data.courseId || '',
    courseTitleAr: data.courseTitleAr || '',
    courseTitleEn: data.courseTitleEn || '',
    questionOriginal: data.questionOriginal || '',
    questionAr: data.questionOriginal || '',
    questionEn: '',
    answerAr: '',
    answerEn: '',
    status: 'pending',
    isVisible: false,
    createdAt: new Date().toISOString(),
  };

  const docRef = await addDoc(collection(db, QUESTIONS_COL), questionPayload);

  // Create notification for admin
  try {
    await createAdminNotification({
      type: 'question',
      courseId: data.courseId,
      courseTitleAr: data.courseTitleAr || 'دورة تعليمية',
      courseTitleEn: data.courseTitleEn || 'Course',
      title: `سؤال جديد على دورة: ${data.courseTitleAr || 'دورة تعليمية'}`,
      message: `سؤال جديد: "${(data.questionOriginal || '').substring(0, 60)}..."`,
    });
  } catch (err) {
    console.error('Failed to create notification for question:', err);
  }

  return docRef.id;
};

export const getCourseReviews = async (courseId: string): Promise<CourseSubmittedReview[]> => {
  const q = query(
    collection(db, REVIEWS_COL),
    where('courseId', '==', courseId),
    where('status', '==', 'approved')
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
    reviewedAt: toISO(d.data().reviewedAt),
  } as CourseSubmittedReview));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getAllPendingReviews = async (): Promise<CourseSubmittedReview[]> => {
  const q = query(
    collection(db, REVIEWS_COL),
    where('status', '==', 'pending')
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as CourseSubmittedReview));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getAllReviewsForCourse = async (courseId: string): Promise<CourseSubmittedReview[]> => {
  const q = query(
    collection(db, REVIEWS_COL),
    where('courseId', '==', courseId)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as CourseSubmittedReview));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const updateReviewStatus = async (
  id: string,
  status: 'approved' | 'rejected'
): Promise<void> => {
  await updateDoc(doc(db, REVIEWS_COL, id), {
    status,
    reviewedAt: serverTimestamp(),
  });
};

export const deleteReview = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, REVIEWS_COL, id));
};

// ═══════════════════════════════════════════════════════════════════════════
// QUESTIONS
// ═══════════════════════════════════════════════════════════════════════════

export const getCourseVisibleQuestions = async (courseId: string): Promise<CourseSubmittedQuestion[]> => {
  const q = query(
    collection(db, QUESTIONS_COL),
    where('courseId', '==', courseId),
    where('status', '==', 'answered'),
    where('isVisible', '==', true)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as CourseSubmittedQuestion));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getAllQuestionsForCourse = async (courseId: string): Promise<CourseSubmittedQuestion[]> => {
  const q = query(
    collection(db, QUESTIONS_COL),
    where('courseId', '==', courseId)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
    createdAt: toISO(d.data().createdAt),
  } as CourseSubmittedQuestion));

  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const updateQuestion = async (
  id: string,
  data: Partial<Pick<CourseSubmittedQuestion, 'questionAr' | 'questionEn' | 'answerAr' | 'answerEn' | 'isVisible' | 'status'>>
): Promise<void> => {
  const updatePayload: Record<string, any> = { ...data };
  if (data.answerAr || data.answerEn) {
    updatePayload.status = 'answered';
    updatePayload.answeredAt = serverTimestamp();
  }
  await updateDoc(doc(db, QUESTIONS_COL, id), updatePayload);
};

export const deleteQuestion = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, QUESTIONS_COL, id));
};
