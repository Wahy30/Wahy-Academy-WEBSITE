import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '@/app/layouts/MainLayout';
import DashboardLayout from '@/app/layouts/DashboardLayout';
import ProtectedRoute from '@/core/guards/ProtectedRoute';
import { bootstrapAuth } from '@/firebase/auth.service';
import PlaceholderPage from '@/features/dashboard/components/PlaceholderPage';
import NotFoundPage from '@/shared/components/seo/NotFoundPage';
import PlaceholderPublicPage from '@/shared/components/seo/PlaceholderPublicPage';

// Public pages
const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const AboutPage = lazy(() => import('@/features/about/pages/AboutPage'));
const PublicTeachersPage = lazy(() => import('@/features/teachers/pages/PublicTeachersPage'));
const PublicEnrollmentPage = lazy(() => import('@/features/enrollments/pages/PublicEnrollmentPage'));
const PublicContactPage = lazy(() => import('@/features/website-content/pages/PublicContactPage'));
const PublicLegalPage = lazy(() => import('@/features/website-content/pages/PublicLegalPage'));

// Auth pages
const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));

// Dashboard pages
const OverviewPage = lazy(() => import('@/features/dashboard/overview/OverviewPage'));
const EnrollmentsCRUD = lazy(() => import('@/features/enrollments/components/EnrollmentsCRUD'));
const ContactMessagesCRUD = lazy(() => import('@/features/website-content/components/ContactMessagesCRUD'));
const HomePageCMS = lazy(() => import('@/features/website-content/pages/HomePageCMS'));
const AboutPageCMS = lazy(() => import('@/features/website-content/about-page/AboutPageCMS'));
const GlobalContentCMS = lazy(() => import('@/features/website-content/pages/GlobalContentCMS'));
const LegalCMS = lazy(() => import('@/features/website-content/components/LegalCMS'));
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage').then(module => ({ default: module.SettingsPage })));
const CoursesPage = lazy(() => import('@/features/courses/pages/CoursesPage'));
const CourseFormPage = lazy(() => import('@/features/courses/pages/CourseFormPage'));
const PublicCourseDetailPage = lazy(() => import('@/features/courses/pages/PublicCourseDetailPage'));
const PublicProgramsPage = lazy(() => import('@/features/courses/pages/PublicProgramsPage'));
const TeachersPage = lazy(() => import('@/features/teachers/pages/TeachersPage'));

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F8F6F3]">
      <div className="w-10 h-10 border-4 border-[#0F3D36] border-t-[#C8A97E] rounded-full animate-spin" />
    </div>
  );
}

export default function AppRouter() {
  // Bootstrap Firebase auth listener once
  useEffect(() => {
    const unsubscribe = bootstrapAuth();
    return () => unsubscribe();
  }, []);

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* ─── Public Routes ─── */}
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />

          <Route path="/about" element={<AboutPage />} />
          <Route path="/teachers" element={<PublicTeachersPage />} />
          <Route
            path="/teachers/:id"
            element={
              <PlaceholderPublicPage
                titleAr="ملف المعلم"
                titleEn="Teacher Profile"
                headingAr="ملف المعلم — قريباً"
                headingEn="Teacher Detail — Coming Soon"
              />
            }
          />
          <Route path="/programs" element={<PublicProgramsPage />} />
          <Route path="/courses/:id" element={<PublicCourseDetailPage />} />
          <Route path="/checkout" element={<PublicEnrollmentPage />} />
          <Route path="/contact" element={<PublicContactPage />} />
          <Route path="/privacy" element={<PublicLegalPage type="privacy" />} />
          <Route path="/terms" element={<PublicLegalPage type="terms" />} />
          <Route
            path="/faq"
            element={
              <PlaceholderPublicPage
                titleAr="الأسئلة الشائعة"
                titleEn="FAQ"
                headingAr="الأسئلة الشائعة — قريباً"
                headingEn="FAQ — Coming Soon"
              />
            }
          />
          <Route
            path="/search"
            element={
              <PlaceholderPublicPage
                titleAr="البحث"
                titleEn="Search"
                headingAr="البحث — قريباً"
                headingEn="Search — Coming Soon"
              />
            }
          />
          <Route
            path="/success"
            element={
              <PlaceholderPublicPage
                titleAr="تم بنجاح"
                titleEn="Success"
                headingAr="تم التسجيل بنجاح — قريباً"
                headingEn="Success — Coming Soon"
              />
            }
          />
        </Route>

        {/* ─── Auth Routes ─── */}
        <Route path="/auth/login" element={<LoginPage />} />

        {/* ─── Protected Dashboard Routes ─── */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['super_admin', 'admin', 'teacher']} />
          }
        >
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<OverviewPage />} />
            <Route
              path="/dashboard/enrollments"
              element={<EnrollmentsCRUD />}
            />
            <Route
              path="/dashboard/teachers"
              element={<TeachersPage />}
            />
            <Route
              path="/dashboard/courses"
              element={<CoursesPage />}
            />
            <Route
              path="/dashboard/courses/create"
              element={<CourseFormPage />}
            />
            <Route
              path="/dashboard/courses/:id/edit"
              element={<CourseFormPage />}
            />
            <Route
              path="/dashboard/admins"
              element={
                <PlaceholderPage
                  titleAr="المشرفون" titleEn="Admins"
                  descriptionAr="إدارة حسابات المشرفين والصلاحيات"
                  descriptionEn="Manage admin accounts and permissions"
                  icon="🛡️"
                />
              }
            />
            <Route path="/dashboard/content">
              <Route path="home" element={<HomePageCMS />} />
              <Route path="about" element={<AboutPageCMS />} />
              <Route path="global" element={<GlobalContentCMS />} />
              <Route path="privacy" element={<LegalCMS type="privacy" />} />
              <Route path="terms" element={<LegalCMS type="terms" />} />
              <Route index element={<Navigate to="/dashboard/content/home" replace />} />
            </Route>
            <Route
              path="/dashboard/contact"
              element={<ContactMessagesCRUD />}
            />
            <Route
              path="/dashboard/testimonials"
              element={
                <PlaceholderPage
                  titleAr="آراء الطلاب" titleEn="Testimonials"
                  descriptionAr="إدارة شهادات وآراء الطلاب"
                  descriptionEn="Manage student testimonials and reviews"
                  icon="⭐"
                />
              }
            />
            <Route
              path="/dashboard/faq"
              element={
                <PlaceholderPage
                  titleAr="الأسئلة الشائعة" titleEn="FAQ"
                  descriptionAr="إدارة الأسئلة والأجوبة الشائعة"
                  descriptionEn="Manage frequently asked questions and answers"
                  icon="❓"
                />
              }
            />
            <Route
              path="/dashboard/media"
              element={
                <PlaceholderPage
                  titleAr="مكتبة الوسائط" titleEn="Media Library"
                  descriptionAr="إدارة الصور والملفات المحملة على Cloudinary"
                  descriptionEn="Manage images and files uploaded to Cloudinary"
                  icon="🖼️"
                />
              }
            />
            <Route
              path="/dashboard/logs"
              element={
                <PlaceholderPage
                  titleAr="سجل النشاط" titleEn="Activity Logs"
                  descriptionAr="مراجعة سجلات الأنشطة والعمليات في النظام"
                  descriptionEn="Review activity and operation logs in the system"
                  icon="📋"
                />
              }
            />
            <Route
              path="/dashboard/settings"
              element={<SettingsPage />}
            />
          </Route>
        </Route>

        {/* ─── 404 ─── */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}
