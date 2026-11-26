import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useCTA } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

export default function CTASection() {
  const { data: cta, isLoading } = useCTA();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) {
    return (
      <section className="py-20 bg-[#0F3D36] animate-pulse">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="rounded-3xl bg-white/10 p-12 flex flex-col items-center gap-6">
            <div className="h-8 w-64 bg-white/20 rounded-xl" />
            <div className="h-5 w-96 bg-white/10 rounded-lg" />
            <div className="h-12 w-40 bg-white/20 rounded-[12px]" />
          </div>
        </div>
      </section>
    );
  }

  if (!cta) return null;

  return (
    <section
      className="relative py-20 overflow-hidden"
      style={{
        backgroundImage: cta.image ? `url(${cta.image})` : undefined,
        backgroundColor: cta.image ? undefined : '#0F3D36',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-[#0F3D36]/80" />

      {/* Decorative elements */}
      <div className="absolute top-8 start-8 w-32 h-32 rounded-full bg-[#C8A97E]/10 blur-2xl" />
      <div className="absolute bottom-8 end-8 w-48 h-48 rounded-full bg-white/5 blur-3xl" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="text-white text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-snug">
            {isAr ? cta.titleAr : cta.titleEn}
          </h2>
          <p className="text-white/80 text-base md:text-lg leading-relaxed mb-10">
            {isAr ? cta.descriptionAr : cta.descriptionEn}
          </p>
          <Link
            to={cta.buttonLink || '/contact'}
            className="inline-flex items-center gap-2 bg-[#C8A97E] hover:bg-[#b8956a] text-white font-bold px-8 py-4 rounded-[12px] transition-all duration-200 hover:shadow-xl text-base"
          >
            {isAr ? cta.buttonTextAr : cta.buttonTextEn}
            <ChevronLeft size={20} className={isAr ? '' : 'rotate-180'} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
