import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import type { AboutPageDocument } from '@/features/website-content/about.types';

interface Props {
  data: AboutPageDocument | null;
  isLoading: boolean;
}

export default function AboutHero({ data, isLoading }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) {
    return (
      <section className="bg-[#0F3D36] py-32 animate-pulse">
        <div className="max-w-[1280px] mx-auto px-4 flex flex-col items-center gap-4">
          <div className="h-10 w-48 bg-white/20 rounded-xl" />
          <div className="h-6 w-96 bg-white/10 rounded-xl" />
          <div className="h-4 w-32 bg-white/10 rounded-xl mt-6" />
        </div>
      </section>
    );
  }

  const title = isAr ? data?.heroTitleAr : data?.heroTitleEn;
  const subtitle = isAr ? data?.heroSubtitleAr : data?.heroSubtitleEn;
  const breadcrumb = isAr ? data?.heroBreadcrumbAr : data?.heroBreadcrumbEn;

  return (
    <section
      className="relative flex items-center justify-center min-h-[500px] overflow-hidden"
      style={{
        backgroundImage: data?.heroBgImage ? `url(${data.heroBgImage})` : undefined,
        backgroundColor: data?.heroBgImage ? undefined : '#0F3D36',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D36]/80 via-[#0F3D36]/60 to-[#0F3D36]/80" />
      
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 w-full text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-white text-5xl md:text-6xl font-bold leading-tight mb-4"
        >
          {title || (isAr ? 'عن أكاديمية وحي لتحفيظ القرآن الكريم' : 'About Wahy Quran Academy')}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-8"
        >
          {subtitle || (isAr ? 'رحلة تعليمية متكاملة نحو إتقان كتاب الله وفهم علومه وفق منهجية علمية حديثة.' : 'An integrated journey towards mastering the Book of Allah.')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="inline-flex items-center gap-2 text-white/60 text-sm"
        >
          <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          <span>/</span>
          <span className="text-white">{breadcrumb || (isAr ? 'من نحن' : 'About')}</span>
        </motion.div>
      </div>
      
      {/* Decorative divider */}
      <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}
