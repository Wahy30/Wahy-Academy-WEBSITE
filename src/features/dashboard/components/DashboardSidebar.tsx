import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Users, BookOpen, GraduationCap, MessageSquare,
  Settings, ChevronLeft, ChevronRight, LogOut, Globe, ShieldCheck, FileText,
} from 'lucide-react';
import { useSidebarStore } from '@/shared/store/sidebar.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { logout } from '@/firebase/auth.service';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect } from 'react';

interface NavItem {
  labelAr: string;
  labelEn: string;
  path: string;
  icon: React.ReactNode;
  roles?: string[];
  group?: string;
}

const NAV_ITEMS: NavItem[] = [
  // Main
  { labelAr: 'لوحة التحكم', labelEn: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={20} />, group: 'main' },

  // Management
  { labelAr: 'التسجيلات', labelEn: 'Enrollments', path: '/dashboard/enrollments', icon: <GraduationCap size={20} />, group: 'management' },
  { labelAr: 'المعلمون', labelEn: 'Teachers', path: '/dashboard/teachers', icon: <Users size={20} />, group: 'management' },
  { labelAr: 'البرامج والدورات', labelEn: 'Programs', path: '/dashboard/courses', icon: <BookOpen size={20} />, group: 'management' },
  { labelAr: 'المشرفون', labelEn: 'Admins', path: '/dashboard/admins', icon: <Users size={20} />, group: 'management', roles: ['super_admin'] },

  // Content
  { labelAr: 'الصفحة الرئيسية', labelEn: 'Home Page', path: '/dashboard/content/home', icon: <Globe size={20} />, group: 'content' },
  { labelAr: 'صفحة من نحن', labelEn: 'About Page', path: '/dashboard/content/about', icon: <BookOpen size={20} />, group: 'content' },
  { labelAr: 'رسائل التواصل', labelEn: 'Messages', path: '/dashboard/contact', icon: <MessageSquare size={20} />, group: 'content' },
  { labelAr: 'سياسة الخصوصية', labelEn: 'Privacy Policy', path: '/dashboard/content/privacy', icon: <ShieldCheck size={20} />, group: 'content' },
  { labelAr: 'الشروط والأحكام', labelEn: 'Terms & Conditions', path: '/dashboard/content/terms', icon: <FileText size={20} />, group: 'content' },
  { labelAr: 'إعدادات عامة', labelEn: 'Global Settings', path: '/dashboard/content/global', icon: <Settings size={20} />, group: 'content' },
];

const GROUP_LABELS: Record<string, { ar: string; en: string }> = {
  main: { ar: '', en: '' },
  management: { ar: 'الإدارة', en: 'Management' },
  content: { ar: 'المحتوى', en: 'Content' },
  system: { ar: 'النظام', en: 'System' },
};

interface SidebarContentProps {
  isCollapsed: boolean;
  isAr: boolean;
  filteredItems: NavItem[];
  user: any;
  toggle: () => void;
  closeMobile: () => void;
  onNavClick?: () => void;
}

function SidebarContent({ isCollapsed, isAr, filteredItems, user, toggle, closeMobile, onNavClick }: SidebarContentProps) {
  const groups = ['main', 'management', 'content', 'system'];

  const handleLogout = async () => {
    closeMobile();
    await logout();
  };

  return (
    <div className="flex flex-col h-full bg-[#0F3D36]">
      {/* Logo */}
      <div className="h-20 flex items-center justify-between px-4 border-b border-white/10 flex-shrink-0">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              key="logo-full"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="w-9 h-9 rounded-xl bg-[#C8A97E] flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">و</span>
              </div>
              <div className="overflow-hidden">
                <p className="text-white font-bold text-sm leading-tight whitespace-nowrap">وحي أكاديمي</p>
                <p className="text-white/50 text-xs whitespace-nowrap">لوحة التحكم</p>
              </div>
            </motion.div>
          )}
          {isCollapsed && (
            <motion.div
              key="logo-icon"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-9 h-9 rounded-xl bg-[#C8A97E] flex items-center justify-center mx-auto"
            >
              <span className="text-white font-bold text-sm">و</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Collapse toggle — desktop only, shown when expanded */}
        {!isCollapsed && (
          <button
            onClick={toggle}
            className="hidden lg:flex w-7 h-7 rounded-lg bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-colors items-center justify-center flex-shrink-0"
          >
            {isAr ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2 space-y-1">
        {groups.map((group) => {
          const groupItems = filteredItems.filter((i) => i.group === group);
          if (groupItems.length === 0) return null;
          const groupLabel = GROUP_LABELS[group];

          return (
            <div key={group}>
              {groupLabel.ar && !isCollapsed && (
                <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-3 pt-4 pb-1">
                  {isAr ? groupLabel.ar : groupLabel.en}
                </p>
              )}
              {groupItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  title={isAr ? item.labelAr : item.labelEn}
                  onClick={onNavClick}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-[#C8A97E] text-white'
                        : 'text-white/70 hover:text-white hover:bg-white/10'
                    } ${isCollapsed ? 'justify-center' : ''}`
                  }
                >
                  <span className="flex-shrink-0">{item.icon}</span>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.15 }}
                        className="overflow-hidden whitespace-nowrap"
                      >
                        {isAr ? item.labelAr : item.labelEn}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="border-t border-white/10 p-3 flex-shrink-0">
        {isCollapsed && (
          <button
            onClick={toggle}
            className="hidden lg:flex w-full justify-center mb-2 p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            {isAr ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </button>
        )}
        <div className={`flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-xl bg-[#C8A97E]/30 flex items-center justify-center flex-shrink-0 text-[#C8A97E] font-bold text-sm">
            {user?.displayName?.charAt(0) ?? user?.email?.charAt(0) ?? 'أ'}
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden"
              >
                <p className="text-white text-sm font-medium truncate">
                  {user?.displayName ?? user?.email}
                </p>
                <p className="text-white/40 text-xs truncate">
                  {user?.role === 'super_admin' ? 'مشرف عام' : user?.role === 'admin' ? 'مشرف' : 'معلم'}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          {!isCollapsed && (
            <button
              onClick={handleLogout}
              title="تسجيل الخروج"
              className="text-white/40 hover:text-white transition-colors flex-shrink-0"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardSidebar() {
  const { isCollapsed, mobileOpen, toggle, closeMobile } = useSidebarStore();
  const { user } = useAuthStore();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const location = useLocation();

  // Close mobile drawer when route changes
  useEffect(() => {
    closeMobile();
  }, [location.pathname, closeMobile]);

  const filteredItems = NAV_ITEMS.filter(
    (item) => !item.roles || (user?.role && item.roles.includes(user.role))
  );

  return (
    <>
      {/* ── Desktop Sidebar ── */}
      <motion.aside
        animate={{ width: isCollapsed ? 72 : 280 }}
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col fixed top-0 start-0 h-screen z-30 overflow-hidden flex-shrink-0"
      >
        <SidebarContent
          isCollapsed={isCollapsed}
          isAr={isAr}
          filteredItems={filteredItems}
          user={user}
          toggle={toggle}
          closeMobile={closeMobile}
        />
      </motion.aside>

      {/* ── Mobile Drawer Overlay ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeMobile}
            className="lg:hidden fixed inset-0 bg-black/50 z-40"
          />
        )}
      </AnimatePresence>

      {/* ── Mobile Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.aside
            key="mobile-drawer"
            initial={{ x: isAr ? '100%' : '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: isAr ? '100%' : '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="lg:hidden fixed top-0 start-0 h-screen w-[280px] z-50 overflow-hidden"
          >
            <SidebarContent
              isCollapsed={false}
              isAr={isAr}
              filteredItems={filteredItems}
              user={user}
              toggle={toggle}
              closeMobile={closeMobile}
              onNavClick={closeMobile}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
