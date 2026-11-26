import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { Link } from 'react-router-dom';
import type { AboutPageDocument } from '@/features/website-content/about.types';

interface Props {
  data: AboutPageDocument | null;
  isLoading: boolean;
}

export default function AboutCTA({ data, isLoading }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) return null;
  if (!data) return null;

  return (
    <section 
      className="relative py-24 bg-[#0F3D36] overflow-hidden"
      style={{
        backgroundImage: data.ctaBgImage ? `url(${data.ctaBgImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundBlendMode: 'overlay',
      }}
    >
      <div className="absolute inset-0 bg-[#0F3D36]/90" />
      
      <div className="relative z-10 max-w-[800px] mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-white text-3xl md:text-5xl font-bold mb-6 leading-tight"
        >
          {isAr ? data.ctaTitleAr : data.ctaTitleEn}
        </motion.h2>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-white/80 text-lg mb-10"
        >
          {isAr ? data.ctaDescAr : data.ctaDescEn}
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <Link
            to={data.ctaBtnUrl || '/contact'}
            className="inline-flex items-center justify-center bg-[#C8A97E] hover:bg-[#b8956a] text-white font-semibold px-8 py-4 rounded-xl transition-all duration-300 hover:shadow-lg hover:-translate-y-1 text-lg"
          >
            {isAr ? data.ctaBtnTextAr : data.ctaBtnTextEn}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
