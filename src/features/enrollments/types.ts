export type EnrollmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface CourseEnrollment {
  id: string;
  courseId: string;
  courseTitleAr: string;
  courseTitleEn: string;
  coursePrice: number;
  courseCurrency: string;
  
  // Student Info
  fullName: string;
  age?: number | string;
  email?: string;
  phone: string;
  state?: string;
  country?: string;
  city?: string;
  preferredTime?: string;
  notes?: string;
  
  status: EnrollmentStatus;
  enrollmentType?: 'full' | 'trial';
  createdAt: string;
  updatedAt?: string;
}
