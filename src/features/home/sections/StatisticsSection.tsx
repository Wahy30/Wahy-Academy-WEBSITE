import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useStatistics, useStatisticsHeader } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import DynamicLucideIcon from '@/shared/components/icons/DynamicLucideIcon';

export default function StatisticsSection() {
  const { data: stats, isLoading } = useStatistics();
  const { data: statsHeader } = useStatisticsHeader();
  const { language } = useLanguageStore();
  const sectionRef = useRef<HTMLElement>(null);
  const isAr = language === 'ar';

  const sectionTitle = isAr
    ? (statsHeader?.titleAr || 'أرقام تعكس رسالتنا')
    : (statsHeader?.titleEn || 'Numbers That Reflect Our Mission');

  if (isLoading) {
    return (
      <section className="bg-[#0F3D36] py-20">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20" />
                <div className="h-10 w-24 bg-white/20 rounded-xl" />
                <div className="h-4 w-32 bg-white/10 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!stats || stats.length === 0) return null;

  return (
    <section ref={sectionRef} className="bg-[#0F3D36] py-20">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-white text-3xl md:text-4xl font-bold">
            {sectionTitle}
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="flex flex-col items-center text-center gap-4"
            >
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl bg-white/10 text-[#C8A97E] flex items-center justify-center">
                <DynamicLucideIcon name={stat.icon} size={32} fallback="Star" />
              </div>

              {/* Number */}
              <div className="text-white text-4xl md:text-5xl font-bold" dir={isAr ? 'rtl' : 'ltr'}>
                {isAr ? (stat.valueAr || stat.value) : (stat.valueEn || stat.value)}
              </div>

              {/* Label */}
              <p className="text-white/70 text-sm font-medium">
                {isAr ? (stat.titleAr ?? stat.labelAr) : (stat.titleEn ?? stat.labelEn)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
