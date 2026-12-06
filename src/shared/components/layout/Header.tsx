import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Globe } from 'lucide-react';
import { useNavbar } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

export default function Header() {
  const { i18n } = useTranslation();
  const { language, setLanguage } = useLanguageStore();
  const isAr = language === 'ar';
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: navbar } = useNavbar();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar';
    setLanguage(next);
    i18n.changeLanguage(next);
  };

  const navLinks = [
    { labelAr: 'الرئيسية', labelEn: 'Home', path: '/' },
    { labelAr: 'من نحن', labelEn: 'About Us', path: '/about' },
    { labelAr: 'المعلمون', labelEn: 'Teachers', path: '/teachers' },
    { labelAr: 'البرامج والدورات', labelEn: 'Programs', path: '/programs' },
    { labelAr: 'تواصل معنا', labelEn: 'Contact Us', path: '/contact' },
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-[0_2px_20px_rgba(0,0,0,0.08)]'
          : 'bg-[#0F3D36]/90 backdrop-blur-sm'
      }`}
      style={{ height: '88px' }}
    >
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 h-full flex items-center justify-between">
        {/* Logo + Name */}
        <Link to="/" className="flex items-center gap-3">
          {navbar?.logo && (
            <img
              src={navbar.logo}
              alt={isAr ? (navbar?.academyNameAr || 'شعار وحي أكاديمي لتحفيظ القرآن') : (navbar?.academyNameEn || 'Wahy Academy Logo')}
              className="h-12 w-12 object-contain"
            />
          )}
          <span
            className={`font-bold text-xl transition-colors duration-300 ${
              isScrolled ? 'text-[#0F3D36]' : 'text-white'
            }`}
          >
            {isAr
              ? (navbar?.academyNameAr || navbar?.academyName || 'وحي أكاديمي')
              : (navbar?.academyNameEn || navbar?.academyName || 'Wahy Academy')}
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navLinks.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors duration-200 hover:text-[#C8A97E] ${
                  isScrolled
                    ? isActive
                      ? 'text-[#C8A97E]'
                      : 'text-[#1F2937]'
                    : isActive
                    ? 'text-[#C8A97E]'
                    : 'text-white/90'
                }`
              }
            >
              {language === 'ar' ? item.labelAr : item.labelEn}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {(navbar?.showLanguageSwitcher ?? true) && (
            <button
              onClick={toggleLanguage}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-[#C8A97E] ${
                isScrolled ? 'text-[#1F2937]' : 'text-white/90'
              }`}
            >
              <Globe size={16} />
              <span>{language === 'ar' ? 'EN' : 'AR'}</span>
            </button>
          )}
          {(navbar?.showRegisterButton ?? true) && (
            <Link
              to={navbar?.registerButtonLink ?? '/contact'}
              className="bg-[#C8A97E] hover:bg-[#b8956a] text-white text-sm font-semibold px-5 py-2.5 rounded-[12px] transition-all duration-200 hover:shadow-md"
            >
              {language === 'ar' ? 'سجّل الآن' : 'Enroll Now'}
            </Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className={`lg:hidden ${isScrolled ? 'text-[#0F3D36]' : 'text-white'}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-[#E5E7EB] overflow-hidden"
          >
            <div className="max-w-[1280px] mx-auto px-4 py-4 flex flex-col gap-2">
              {navLinks.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `py-3 px-4 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#0F3D36]/10 text-[#0F3D36]'
                        : 'text-[#1F2937] hover:bg-gray-50'
                    }`
                  }
                >
                  {language === 'ar' ? item.labelAr : item.labelEn}
                </NavLink>
              ))}
              <div className="border-t border-[#E5E7EB] pt-3 mt-2 flex items-center justify-between">
                <button
                  onClick={toggleLanguage}
                  className="flex items-center gap-2 text-sm font-medium text-[#6B7280]"
                >
                  <Globe size={16} />
                  {language === 'ar' ? 'English' : 'العربية'}
                </button>
                <Link
                  to={navbar?.registerButtonLink ?? '/contact'}
                  className="bg-[#C8A97E] text-white text-sm font-semibold px-5 py-2.5 rounded-[12px]"
                  onClick={() => setMobileOpen(false)}
                >
                  {language === 'ar' ? 'سجّل الآن' : 'Enroll Now'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
