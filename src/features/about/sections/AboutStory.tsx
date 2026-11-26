import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { aboutValuesService } from '@/features/website-content/about.service';
import type { AboutPageDocument, AboutValueItem } from '@/features/website-content/about.types';
import * as Icons from 'lucide-react';

interface Props {
  data: AboutPageDocument | null;
  isLoading: boolean;
}

export default function AboutStory({ data, isLoading }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [values, setValues] = useState<AboutValueItem[]>([]);

  useEffect(() => {
    aboutValuesService.getAll().then(setValues).catch(console.error);
  }, []);

  if (isLoading) return null; // Add skeleton if needed

  const label = isAr ? data?.storyLabelAr : data?.storyLabelEn;
  const title = isAr ? data?.storyTitleAr : data?.storyTitleEn;
  const desc = isAr ? data?.storyDescAr : data?.storyDescEn;
  const badgeTitle = isAr ? data?.storyBadgeTitleAr : data?.storyBadgeTitleEn;
  const badgeDesc = isAr ? data?.storyBadgeDescAr : data?.storyBadgeDescEn;

  return (
    <section className="bg-white py-20 relative z-10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-[#C8A97E] text-sm font-semibold mb-2"
          >
            {label || (isAr ? 'قصة وحي أكاديمي' : 'Wahy Academy Story')}
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl md:text-4xl font-bold text-[#0F3D36] mb-6"
          >
            {title || (isAr ? 'رسالة بدأت برؤية' : 'A Message Started with a Vision')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-[#6B7280] leading-relaxed"
          >
            {desc || (isAr ? 'بدأت وحي أكاديمي برؤية واضحة تتمثل في تقديم تعليم قرآني متميز...' : 'Wahy Academy started with a clear vision...')}
          </motion.p>
        </div>

        {/* Image & Floating Badge */}
        {data?.storyImage && (
          <div className="relative mb-20">
            <img src={data.storyImage} alt="Story" className="w-full h-[400px] object-cover rounded-3xl shadow-xl" />
            <div className="absolute top-1/2 -translate-y-1/2 end-8 md:end-16 bg-[#0F3D36] p-8 rounded-full w-40 h-40 flex flex-col items-center justify-center text-center text-white border-4 border-white shadow-2xl">
              <span className="font-bold text-sm mb-1">{badgeTitle || 'رسالتنا'}</span>
              <span className="text-xs text-white/80">{badgeDesc || 'تعليم القرآن بإتقان وإخلاص'}</span>
            </div>
          </div>
        )}

        {/* Values Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {values.filter(v => v.isActive).map((val, idx) => {
            const Icon = (Icons as any)[val.icon] || Icons.Star;
            return (
              <motion.div
                key={val.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center hover:shadow-xl transition-shadow"
              >
                <div className="w-16 h-16 bg-[#0F3D36]/5 text-[#C8A97E] rounded-full flex items-center justify-center mx-auto mb-6">
                  <Icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-[#0F3D36] mb-4">
                  {isAr ? val.titleAr : val.titleEn}
                </h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">
                  {isAr ? val.descriptionAr : val.descriptionEn}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
