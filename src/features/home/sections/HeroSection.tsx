import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, ChevronLeft } from 'lucide-react';
import { useHero } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import HeroSkeleton from '../components/HeroSkeleton';

export default function HeroSection() {
  const { data: hero, isLoading, isError } = useHero();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) return <HeroSkeleton />;
  if (isError || !hero) return null;

  const title =
    (isAr ? hero.titleAr : hero.titleEn) ||
    (isAr
      ? 'أكاديمية وحي لتحفيظ القرآن الكريم أونلاين'
      : 'Wahy Academy for Online Quran Memorization');
  const subtitle = isAr ? hero.subtitleAr : hero.subtitleEn;
  const description = isAr ? hero.descriptionAr : hero.descriptionEn;
  const primaryBtnText = isAr ? hero.primaryButtonTextAr : hero.primaryButtonTextEn;
  const secondaryBtnText = isAr ? hero.secondaryButtonTextAr : hero.secondaryButtonTextEn;

  // Responsive background: mobile image falls back to desktop image
  const desktopBg = hero.heroImage;
  const mobileBg = hero.heroImageMobile || hero.heroImage;

  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#0F3D36]">
      {/* Desktop background image (md and up) */}
      {desktopBg && (
        <div
          className="absolute inset-0 hidden md:block bg-cover bg-center"
          style={{ backgroundImage: `url(${desktopBg})` }}
        />
      )}
      {/* Mobile background image (below md) */}
      {mobileBg && (
        <div
          className="absolute inset-0 block md:hidden bg-cover bg-center bg-top"
          style={{ backgroundImage: `url(${mobileBg})` }}
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D36]/70 via-[#0F3D36]/60 to-[#0F3D36]/80" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 w-full pt-[45px] pb-20 md:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="text-center lg:text-start"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-[#C8A97E] text-lg font-medium mb-4 tracking-wide"
            >
              {subtitle}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-white text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6"
            >
              {title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.5 }}
              className="text-white/80 text-base md:text-lg leading-relaxed mb-10 max-w-lg"
            >
              {description}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              {primaryBtnText && (
                <Link
                  to={hero.primaryButtonLink || '/contact'}
                  className="flex items-center gap-2 bg-[#C8A97E] hover:bg-[#b8956a] text-white font-semibold px-7 py-3.5 rounded-[12px] transition-all duration-200 hover:shadow-lg text-sm md:text-base"
                >
                  {primaryBtnText}
                  <ChevronLeft size={18} className={isAr ? '' : 'rotate-180'} />
                </Link>
              )}
              {secondaryBtnText && (
                <Link
                  to={hero.secondaryButtonLink || '/programs'}
                  className="flex items-center gap-2 border border-white/50 text-white hover:border-white hover:bg-white/10 font-semibold px-7 py-3.5 rounded-[12px] transition-all duration-200 text-sm md:text-base"
                >
                  <Play size={16} className="fill-white" />
                  {secondaryBtnText}
                </Link>
              )}
            </motion.div>
          </motion.div>

          {/* Right: Logo Image */}
          {hero.logo && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.7, ease: 'easeOut' }}
              className="flex justify-center lg:justify-end"
            >
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-[#C8A97E]/20 blur-3xl scale-125" />
                <img
                  src={hero.logo}
                  alt={isAr ? 'شعار أكاديمية وحي لتحفيظ القرآن الكريم' : 'Wahy Academy Logo'}
                  className="relative z-10 w-64 h-64 lg:w-80 lg:h-80 object-contain drop-shadow-2xl"
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 inset-x-0 h-24 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}

