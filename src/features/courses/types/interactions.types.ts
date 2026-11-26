// Types for user-submitted Course Reviews and Questions (stored in separate collections)

export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type QuestionStatus = 'pending' | 'answered';

export interface CourseSubmittedReview {
  id: string;
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
  studentName: string;
  rating: number;        // 1-5
  comment: string;       // user writes in any language
  status: ReviewStatus;
  createdAt: string;
  reviewedAt?: string;
}

export interface CourseSubmittedQuestion {
  id: string;
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
  questionOriginal: string; // what the user typed
  questionAr: string;       // admin can fill/translate
  questionEn: string;       // admin can fill/translate
  answerAr: string;
  answerEn: string;
  status: QuestionStatus;
  isVisible: boolean;       // admin toggle to show/hide on page
  createdAt: string;
  answeredAt?: string;
}
