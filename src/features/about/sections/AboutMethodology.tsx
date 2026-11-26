import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { aboutMethodologyService, getAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutMethodologyItem, AboutPageDocument } from '@/features/website-content/about.types';
import * as Icons from 'lucide-react';

export default function AboutMethodology() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [items, setItems] = useState<AboutMethodologyItem[]>([]);
  const [pageSettings, setPageSettings] = useState<AboutPageDocument | null>(null);

  useEffect(() => {
    Promise.all([
      aboutMethodologyService.getAll(),
      getAboutPageSettings(),
    ]).then(([methodologyItems, settings]) => {
      setItems(methodologyItems);
      setPageSettings(settings);
    }).catch(console.error);
  }, []);

  if (!items.length) return null;

  const sectionTitle = isAr
    ? (pageSettings?.methodologyTitleAr || 'منهجنا التعليمي')
    : (pageSettings?.methodologyTitleEn || 'Our Educational Methodology');

  return (
    <section className="bg-[#F8F6F3] py-20 relative">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-[#0F3D36] text-3xl font-bold mb-4">
            {sectionTitle}
          </h2>
          <div className="w-24 h-1 bg-[#C8A97E] mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.filter(i => i.isActive).map((item, idx) => {
            const Icon = (Icons as any)[item.icon] || Icons.BookOpen;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-[#E5E7EB] text-center hover:shadow-md transition-shadow relative overflow-hidden group"
              >
                <div className="w-16 h-16 rounded-full bg-[#0F3D36] text-white flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                  <Icon size={28} />
                </div>
                <h3 className="font-bold text-[#0F3D36] text-lg mb-3">
                  {isAr ? item.titleAr : item.titleEn}
                </h3>
                <p className="text-[#6B7280] text-sm leading-relaxed">
                  {isAr ? item.descriptionAr : item.descriptionEn}
                </p>
                
                {/* Connection line logic for desktop */}
                {idx < items.filter(i => i.isActive).length - 1 && (
                  <div className="hidden lg:block absolute top-14 -end-8 w-16 h-[2px] bg-dashed border-t-2 border-dashed border-[#C8A97E]/30" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
