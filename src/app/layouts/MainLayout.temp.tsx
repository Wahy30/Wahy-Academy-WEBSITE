import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { WhatsAppIcon } from '@/shared/components/ui/SocialIcons';
import Header from '@/shared/components/layout/Header';
import Footer from '@/shared/components/layout/Footer';
import { useContactInfo } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

export default function MainLayout() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { data: contact } = useContactInfo();
  const { language } = useLanguageStore();

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const whatsappUrl = contact?.whatsapp
    ? `https://wa.me/${contact.whatsapp.replace(/\D/g, '')}`
    : null;

  return (
    <div className="min-h-screen flex flex-col" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Header />
      <main className="flex-1 pt-[88px]">
        <Outlet />
      </main>
      <Footer />

      {/* Floating WhatsApp Button */}
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="fixed bottom-20 end-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        >
          <WhatsAppIcon size={26} />
        </a>
      )}

      {/* Scroll To Top */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="fixed bottom-5 end-5 z-40 w-11 h-11 rounded-full bg-[#0F3D36] text-white flex items-center justify-center shadow-md hover:bg-[#145A50] transition-colors"
          >
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Sticky Mobile CTA */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5E7EB] px-4 py-3">
        <a
          href="/contact"
          className="block w-full text-center bg-[#C8A97E] text-white font-semibold py-3 rounded-xl text-sm hover:bg-[#b8956a] transition-colors"
        >
          {language === 'ar' ? 'ط³ط¬ظ‘ظ„ ط§ظ„ط¢ظ†' : 'Enroll Now'}
        </a>
      </div>
    </div>
  );
}
