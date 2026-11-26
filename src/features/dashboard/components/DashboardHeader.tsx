import { useLocation } from 'react-router-dom';
import { Menu, Globe } from 'lucide-react';
import { useSidebarStore } from '@/shared/store/sidebar.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { useLanguageStore } from '@/shared/store/language.store';
import { useTranslation } from 'react-i18next';
import AdminNotificationsDropdown from '@/features/courses/components/AdminNotificationsDropdown';

// Breadcrumb label map
const ROUTE_LABELS: Record<string, { ar: string; en: string }> = {
  '/dashboard': { ar: 'لوحة التحكم', en: 'Overview' },
  '/dashboard/enrollments': { ar: 'التسجيلات', en: 'Enrollments' },
  '/dashboard/teachers': { ar: 'المعلمون', en: 'Teachers' },
  '/dashboard/courses': { ar: 'البرامج', en: 'Programs' },
  '/dashboard/users': { ar: 'المستخدمون', en: 'Users' },
  '/dashboard/admins': { ar: 'المشرفون', en: 'Admins' },
  '/dashboard/content': { ar: 'محتوى الموقع', en: 'Website Content' },
  '/dashboard/contact': { ar: 'رسائل التواصل', en: 'Contact Messages' },
  '/dashboard/testimonials': { ar: 'آراء الطلاب', en: 'Testimonials' },
  '/dashboard/faq': { ar: 'الأسئلة الشائعة', en: 'FAQ' },
  '/dashboard/media': { ar: 'مكتبة الوسائط', en: 'Media Library' },
  '/dashboard/logs': { ar: 'سجل النشاط', en: 'Activity Logs' },
  '/dashboard/settings': { ar: 'الإعدادات', en: 'Settings' },
};

export default function DashboardHeader() {
  const { toggle, toggleMobile } = useSidebarStore();
  const { user } = useAuthStore();
  const { language, setLanguage } = useLanguageStore();
  const { i18n } = useTranslation();
  const location = useLocation();
  const isAr = language === 'ar';

  const currentLabel = ROUTE_LABELS[location.pathname] ?? { ar: 'لوحة التحكم', en: 'Dashboard' };

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    i18n.changeLanguage(next);
  };

  return (
    <header className="h-16 md:h-20 bg-white border-b border-[#E5E7EB] flex items-center justify-between px-4 md:px-6 flex-shrink-0">
      {/* Left: Mobile menu + Page Title */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger — opens the drawer */}
        <button
          onClick={toggleMobile}
          className="lg:hidden w-9 h-9 rounded-xl bg-[#F8F6F3] text-[#6B7280] flex items-center justify-center hover:bg-[#E5E7EB] transition-colors"
        >
          <Menu size={18} />
        </button>
        <div>
          <h1 className="text-lg font-bold text-[#0F3D36]">
            {isAr ? currentLabel.ar : currentLabel.en}
          </h1>
          <p className="text-xs text-[#6B7280]">
            {isAr ? 'مرحباً بك في لوحة التحكم' : 'Welcome to the Dashboard'}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 text-sm font-medium text-[#6B7280] hover:text-[#0F3D36] transition-colors px-3 py-2 rounded-lg hover:bg-[#F8F6F3]"
        >
          <Globe size={16} />
          <span>{language === 'ar' ? 'EN' : 'AR'}</span>
        </button>

        {/* Dynamic Admin Notifications Dropdown */}
        <AdminNotificationsDropdown />

        {/* Avatar */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F3D36] flex items-center justify-center text-[#C8A97E] font-bold text-sm">
            {user?.displayName?.charAt(0) ?? user?.email?.charAt(0)?.toUpperCase() ?? 'أ'}
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-[#1F2937] leading-tight">
              {user?.displayName ?? user?.email}
            </p>
            <p className="text-xs text-[#6B7280]">
              {user?.role === 'super_admin' ? (isAr ? 'مشرف عام' : 'Super Admin') :
               user?.role === 'admin' ? (isAr ? 'مشرف' : 'Admin') :
               isAr ? 'معلم' : 'Teacher'}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
