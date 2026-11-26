import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { aboutStatisticsService, getAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutStatisticItem, AboutPageDocument } from '@/features/website-content/about.types';
import * as Icons from 'lucide-react';

export default function AboutStatistics() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [stats, setStats] = useState<AboutStatisticItem[]>([]);
  const [pageSettings, setPageSettings] = useState<AboutPageDocument | null>(null);

  useEffect(() => {
    Promise.all([
      aboutStatisticsService.getAll(),
      getAboutPageSettings(),
    ]).then(([statItems, settings]) => {
      setStats(statItems);
      setPageSettings(settings);
    }).catch(console.error);
  }, []);

  if (!stats.length) return null;

  const sectionTitle = isAr
    ? (pageSettings?.statisticsTitleAr || 'أرقام نفخر بها')
    : (pageSettings?.statisticsTitleEn || 'Numbers We Are Proud Of');

  return (
    <section className="bg-white py-20 relative">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-[#C8A97E]/50" />
            <h2 className="text-[#0F3D36] text-3xl font-bold">
              {sectionTitle}
            </h2>
            <div className="h-[1px] w-12 bg-[#C8A97E]/50" />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.filter(s => s.isActive).map((stat, idx) => {
            const Icon = (Icons as any)[stat.icon] || Icons.Star;
            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flex flex-col items-center text-center gap-4 p-8 bg-white border border-[#E5E7EB] rounded-2xl hover:border-[#C8A97E] hover:shadow-lg transition-all"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#0F3D36]/5 text-[#C8A97E] flex items-center justify-center mb-2">
                  <Icon size={32} />
                </div>
                <div className="flex items-center gap-1 text-[#0F3D36] text-4xl font-bold" dir="ltr">
                  <span>{stat.suffix}</span>
                  <span>{stat.number}</span>
                </div>
                <p className="text-[#6B7280] text-sm font-medium">
                  {isAr ? stat.labelAr : stat.labelEn}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
