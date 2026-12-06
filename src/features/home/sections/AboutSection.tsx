import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft } from 'lucide-react';
import { useAbout } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

export default function AboutSection() {
  const { data: about, isLoading } = useAbout();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) {
    return (
      <section className="py-20 bg-[#F8F6F3]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center animate-pulse">
            <div className="rounded-3xl bg-gray-200 h-96 w-full" />
            <div className="space-y-4">
              <div className="h-4 w-24 bg-gray-200 rounded-full" />
              <div className="h-10 w-3/4 bg-gray-200 rounded-xl" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-200 rounded-lg" />
                <div className="h-4 w-5/6 bg-gray-200 rounded-lg" />
                <div className="h-4 w-4/5 bg-gray-200 rounded-lg" />
              </div>
              <div className="h-12 w-36 bg-gray-200 rounded-[12px]" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!about) {
    return (
      <section className="py-20 bg-[#F8F6F3] overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <p className="text-[#C8A97E] font-semibold text-sm tracking-widest uppercase">
              {isAr ? 'عن الأكاديمية' : 'About the Academy'}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F3D36] leading-snug">
              {isAr
                ? 'أكاديمية وحي لتحفيظ القرآن الكريم وتعليم التجويد أونلاين'
                : 'Wahy Academy for Online Quran Memorization and Tajweed'}
            </h2>
            <p className="text-[#6B7280] leading-relaxed text-base">
              {isAr
                ? 'تُعد أكاديمية وحي (وحي أكاديمي) منصة تعليمية متخصصة في تحفيظ القرآن الكريم وتعليم التجويد أونلاين للأطفال والكبار عن بعد، بإشراف معلمين ومعلمات متقنين لكتاب الله. نقدم برامج مرنة ومناهج واضحة تناسب جميع المستويات من التأسيس وتصحيح التلاوة إلى الحفظ والمراجعة المنتظمة.'
                : 'Wahy Academy (Wahy Quran Academy) is an online Quran academy dedicated to online Quran memorization and Tajweed classes for kids and adults with qualified male and female Quran teachers.'}
            </p>
            <div className="pt-2">
              <Link
                to="/about"
                className="inline-flex items-center gap-2 bg-[#0F3D36] hover:bg-[#145A50] text-white font-semibold px-7 py-3.5 rounded-[12px] transition-all duration-200 hover:shadow-lg text-sm"
              >
                {isAr ? 'تعرف على أكاديمية وحي' : 'Learn More About Wahy'}
                <ChevronLeft size={18} className={isAr ? '' : 'rotate-180'} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-[#F8F6F3] overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: isAr ? 40 : -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className={`order-2 ${isAr ? 'lg:order-2' : 'lg:order-1'}`}
          >
            {about.image ? (
              <div className="relative overflow-visible">
                <img
                  src={about.image}
                  alt={isAr ? about.titleAr : about.titleEn}
                  className="w-full rounded-3xl object-cover aspect-[4/3] shadow-[0_10px_40px_rgba(0,0,0,0.12)]"
                />
                {/* Decorative corner accent — clipped to avoid horizontal scroll */}
                <div className="absolute -bottom-3 -end-3 w-20 h-20 rounded-2xl bg-[#C8A97E]/20 -z-10 max-sm:hidden" />
                <div className="absolute -top-3 -start-3 w-14 h-14 rounded-xl bg-[#0F3D36]/10 -z-10 max-sm:hidden" />
              </div>
            ) : (
              <div className="w-full rounded-3xl bg-gray-200 aspect-[4/3]" />
            )}
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: isAr ? -40 : 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className={`order-1 ${isAr ? 'lg:order-1' : 'lg:order-2'}`}
          >
            <p className="text-[#C8A97E] font-semibold text-sm tracking-widest uppercase mb-3">
              {isAr ? (about.subtitleAr || 'من نحن') : (about.subtitleEn || 'About Us')}
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F3D36] mb-6 leading-snug">
              {isAr ? about.titleAr : about.titleEn}
            </h2>
            <p className="text-[#6B7280] leading-relaxed mb-8 text-base">
              {isAr ? about.descriptionAr : about.descriptionEn}
            </p>

            {/* Vision & Mission */}
            {(about.visionAr || about.visionEn) && (
              <div className="space-y-4 mb-8">
                <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB]">
                  <h3 className="font-bold text-[#0F3D36] mb-1 text-sm">
                    {isAr ? 'رؤيتنا' : 'Our Vision'}
                  </h3>
                  <p className="text-[#6B7280] text-sm leading-relaxed">
                    {isAr ? about.visionAr : about.visionEn}
                  </p>
                </div>
                {(about.missionAr || about.missionEn) && (
                  <div className="p-4 rounded-2xl bg-white border border-[#E5E7EB]">
                    <h3 className="font-bold text-[#0F3D36] mb-1 text-sm">
                      {isAr ? 'رسالتنا' : 'Our Mission'}
                    </h3>
                    <p className="text-[#6B7280] text-sm leading-relaxed">
                      {isAr ? about.missionAr : about.missionEn}
                    </p>
                  </div>
                )}
              </div>
            )}

            <Link
              to={about.buttonLink || '/about'}
              className="inline-flex items-center gap-2 bg-[#0F3D36] hover:bg-[#145A50] text-white font-semibold px-7 py-3.5 rounded-[12px] transition-all duration-200 hover:shadow-lg text-sm"
            >
              {isAr ? (about.buttonTextAr || 'اقرأ المزيد') : (about.buttonTextEn || 'Read More')}
              <ChevronLeft size={18} className={isAr ? '' : 'rotate-180'} />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
