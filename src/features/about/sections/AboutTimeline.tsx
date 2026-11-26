import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { aboutTimelineService, getAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutTimelineItem, AboutPageDocument } from '@/features/website-content/about.types';
import * as Icons from 'lucide-react';

export default function AboutTimeline() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [items, setItems] = useState<AboutTimelineItem[]>([]);
  const [pageSettings, setPageSettings] = useState<AboutPageDocument | null>(null);

  useEffect(() => {
    Promise.all([
      aboutTimelineService.getAll(),
      getAboutPageSettings(),
    ]).then(([timelineItems, settings]) => {
      setItems(timelineItems);
      setPageSettings(settings);
    }).catch(console.error);
  }, []);

  if (!items.length) return null;

  const sectionTitle = isAr
    ? (pageSettings?.timelineTitleAr || 'رحلتنا في خدمة كتاب الله')
    : (pageSettings?.timelineTitleEn || 'Our Journey in Serving the Book of Allah');

  return (
    <section className="bg-white py-20 relative overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F3D36]">
            {sectionTitle}
          </h2>
        </div>

        <div className="relative mt-20">
          {/* Horizontal Line */}
          <div className="absolute top-[40px] start-0 end-0 h-0.5 bg-[#E5E7EB] -z-10 hidden md:block" />

          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {items.filter(i => i.isActive).map((item, idx) => {
              const Icon = (Icons as any)[item.icon] || Icons.Star;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex flex-col items-center text-center relative group"
                >
                  {/* Icon Circle */}
                  <div className="w-20 h-20 bg-white border-2 border-[#C8A97E] text-[#C8A97E] rounded-full flex items-center justify-center mb-4 group-hover:bg-[#C8A97E] group-hover:text-white transition-colors">
                    <Icon size={32} />
                  </div>
                  
                  {/* Year */}
                  <div className="text-[#0F3D36] font-bold text-lg mb-2">{item.year}</div>
                  
                  {/* Title & Desc */}
                  <h3 className="font-bold text-[#1F2937] text-sm mb-2">
                    {isAr ? item.titleAr : item.titleEn}
                  </h3>
                  <p className="text-[#6B7280] text-xs leading-relaxed">
                    {isAr ? item.descriptionAr : item.descriptionEn}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
