import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { aboutFeaturesService, getAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutFeatureItem, AboutPageDocument } from '@/features/website-content/about.types';
import * as Icons from 'lucide-react';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function AboutFeatures() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const [features, setFeatures] = useState<AboutFeatureItem[]>([]);
  const [pageSettings, setPageSettings] = useState<AboutPageDocument | null>(null);

  useEffect(() => {
    Promise.all([
      aboutFeaturesService.getAll(),
      getAboutPageSettings(),
    ]).then(([feats, settings]) => {
      setFeatures(feats);
      setPageSettings(settings);
    }).catch(console.error);
  }, []);

  if (!features.length) return null;

  const sectionTitle = isAr
    ? (pageSettings?.featuresTitleAr || 'لماذا تختار وحي أكاديمي ؟')
    : (pageSettings?.featuresTitleEn || 'Why Choose Wahy Academy?');

  return (
    <section className="bg-[#0F3D36] py-16 shadow-[0_4px_24px_rgba(0,0,0,0.04)] relative z-20">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-[1px] w-12 bg-[#C8A97E]/50" />
            <h2 className="text-white text-2xl font-bold">
              {sectionTitle}
            </h2>
            <div className="h-[1px] w-12 bg-[#C8A97E]/50" />
          </div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6"
        >
          {features.filter(f => f.isActive).map((feature) => {
            const Icon = (Icons as any)[feature.icon] || Icons.Star;
            return (
              <motion.div
                key={feature.id}
                variants={itemVariants}
                className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl group"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#C8A97E]/10 text-[#C8A97E] flex items-center justify-center border border-[#C8A97E]/20 group-hover:bg-[#C8A97E] group-hover:text-white transition-all duration-300">
                  <Icon size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-white text-sm mb-1">
                    {isAr ? feature.titleAr : feature.titleEn}
                  </h3>
                  <p className="text-white/60 text-xs leading-relaxed">
                    {isAr ? feature.descriptionAr : feature.descriptionEn}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
