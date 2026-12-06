import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import DashboardSidebar from '@/features/dashboard/components/DashboardSidebar';
import DashboardHeader from '@/features/dashboard/components/DashboardHeader';
import { useSidebarStore } from '@/shared/store/sidebar.store';
import { useLanguageStore } from '@/shared/store/language.store';
import SeoHead from '@/shared/components/seo/SeoHead';

export default function DashboardLayout() {
  const { isCollapsed } = useSidebarStore();
  const { language } = useLanguageStore();
  const isRtl = language === 'ar';
  const location = useLocation();

  // Track whether we're on a large screen
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener('change', handler);
    setIsDesktop(mq.matches);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // On desktop: shift content by sidebar width. On mobile: no shift (drawer overlay)
  const marginStart = isDesktop ? (isCollapsed ? 72 : 280) : 0;

  return (
    <>
      <SeoHead
        titleAr="لوحة التحكم"
        titleEn="Dashboard"
        language={language}
        url={location.pathname}
        noIndex
      />
      <div
        className="min-h-screen bg-[#F8F6F3] flex"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
      {/* Sidebar — renders fixed desktop sidebar + mobile drawer with overlay */}
      <DashboardSidebar />

      {/* Main content area */}
      <motion.div
        animate={{ marginInlineStart: marginStart }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="flex-1 flex flex-col min-h-screen min-w-0"
      >
        {/* Header */}
        <DashboardHeader />

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </motion.div>
    </div>
    </>
  );
}
