import { motion } from 'framer-motion';
import { BookOpen, Users, Video, Award, Globe } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const STATIC_FEATURES = [
  {
    id: '1',
    icon: <Users size={28} />,
    titleAr: 'معلمون مجازون',
    titleEn: 'Certified Teachers',
    subtitleAr: 'نخبة من المشايخ المتخصصين',
    subtitleEn: 'Elite specialized scholars',
  },
  {
    id: '2',
    icon: <Video size={28} />,
    titleAr: 'جلسات تفاعلية',
    titleEn: 'Interactive Sessions',
    subtitleAr: 'حلقات أونلاين مباشرة 100%',
    subtitleEn: '100% Live online classes',
  },
  {
    id: '3',
    icon: <BookOpen size={28} />,
    titleAr: 'مناهج معتمدة',
    titleEn: 'Accredited Curriculum',
    subtitleAr: 'مقررات علمية ومسارات مخصصة',
    subtitleEn: 'Scientific modules & custom paths',
  },
  {
    id: '4',
    icon: <Award size={28} />,
    titleAr: 'شهادات إجازة',
    titleEn: 'Ijaza Certificates',
    subtitleAr: 'أسانيد متصلة بالنبي ﷺ',
    subtitleEn: 'Linked chains to the Prophet ﷺ',
  },
  {
    id: '5',
    icon: <Globe size={28} />,
    titleAr: 'أوقات مرنة',
    titleEn: 'Flexible Timing',
    subtitleAr: 'على مدار الساعة وطوال الأسبوع',
    subtitleEn: 'Available 24/7 all week',
  },
];

export default function FeaturesSection() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  return (
    <section className="bg-white py-12 shadow-[0_4px_24px_rgba(0,0,0,0.04)] relative z-20">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6"
        >
          {STATIC_FEATURES.map((feature) => (
            <motion.div
              key={feature.id}
              variants={itemVariants}
              className="flex flex-col items-center text-center gap-3 p-4 rounded-2xl hover:bg-[#F8F6F3] transition-colors group"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center group-hover:bg-[#0F3D36] group-hover:text-white transition-all duration-300">
                {feature.icon}
              </div>
              <div>
                <h3 className="font-bold text-[#1F2937] text-sm mb-1">
                  {isAr ? feature.titleAr : feature.titleEn}
                </h3>
                <p className="text-[#6B7280] text-xs leading-relaxed">
                  {isAr ? feature.subtitleAr : feature.subtitleEn}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
