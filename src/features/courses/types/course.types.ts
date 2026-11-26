export type CourseType = 'individual' | 'group' | 'online' | 'offline' | 'hybrid';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'all';
export type CourseStatus = 'draft' | 'published';

export interface CurriculumLesson {
  id: string;
  titleAr: string;
  titleEn: string;
  duration: string;
  order: number;
}

export interface CurriculumStage {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  order: number;
  lessons: CurriculumLesson[];
}

export interface CourseFeatureItem {
  id: string;
  icon: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  order: number;
  isActive: boolean;
}

export interface LearningOutcomeItem {
  id: string;
  textAr: string;
  textEn: string;
  order: number;
}

export interface CourseReviewItem {
  id: string;
  studentName: string;
  studentImage?: string;
  rating: number;
  reviewAr: string;
  reviewEn: string;
  date: string;
  isPublished: boolean;
}

export interface CourseFAQItem {
  id: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  order: number;
}

export interface FullCourse {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  shortDescriptionAr: string;
  shortDescriptionEn: string;
  featuredImage: string;
  heroBgImage?: string;
  introVideoUrl?: string;
  category: string;
  type: CourseType;
  difficultyLevel: DifficultyLevel;
  language: string;
  status: CourseStatus;
  isFeatured: boolean;

  // Pricing
  price: number;
  oldPrice?: number;
  discountPercentage?: number;
  currency: string;
  isFree: boolean;
  isEnrollmentOpen: boolean;

  // Statistics
  durationMonths?: number;
  totalLessons?: number;
  totalHours?: number;
  studentsCount?: number;
  rating?: number;
  reviewsCount?: number;
  hasCertificate: boolean;
  hasLiveSessions: boolean;

  // Overview & Repeatables
  overviewTitleAr?: string;
  overviewTitleEn?: string;
  overviewDescAr?: string;
  overviewDescEn?: string;

  features: CourseFeatureItem[];
  learningOutcomes: LearningOutcomeItem[];
  stages: CurriculumStage[];

  // Teacher Reference
  teacherId?: string;

  // Reviews & FAQ
  reviews: CourseReviewItem[];
  faqs: CourseFAQItem[];

  // Related Courses
  relatedCourseIds?: string[];

  // Buttons
  enrollBtnTextAr?: string;
  enrollBtnTextEn?: string;
  enrollBtnUrl?: string;
  studyPlanBtnTextAr?: string;
  studyPlanBtnTextEn?: string;
  studyPlanBtnUrl?: string;

  // SEO
  seoMetaTitleAr?: string;
  seoMetaTitleEn?: string;
  seoMetaDescAr?: string;
  seoMetaDescEn?: string;
  seoKeywords?: string[];
  ogImage?: string;

  order: number;
  createdAt?: string;
  updatedAt?: string;
}
