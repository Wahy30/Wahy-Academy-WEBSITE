import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import type { AboutPageDocument } from '@/features/website-content/about.types';
import { Quote } from 'lucide-react';

interface Props {
  data: AboutPageDocument | null;
  isLoading: boolean;
}

export default function AboutManagement({ data, isLoading }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  if (isLoading) return null;
  if (!data) return null;

  return (
    <section className="bg-white py-20 relative">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        
        <div className="grid md:grid-cols-2 gap-12 items-center bg-[#F8F6F3] rounded-[2rem] p-8 md:p-12">
          
          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: isAr ? 30 : -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-[#0F3D36] text-3xl font-bold mb-6">
              {isAr ? data.mgmtTitleAr : data.mgmtTitleEn}
            </h2>
            <div className="relative mb-8">
              <Quote size={40} className="text-[#C8A97E] opacity-50 mb-4" />
              <p className="text-[#6B7280] text-lg leading-relaxed font-medium italic">
                {isAr ? data.mgmtQuoteAr : data.mgmtQuoteEn}
              </p>
            </div>
            <div>
              <p className="text-[#0F3D36] font-bold">
                {isAr ? data.mgmtSignatureAr : data.mgmtSignatureEn}
              </p>
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: isAr ? -30 : 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative h-full min-h-[300px]"
          >
            <img 
              src={data.mgmtImage} 
              alt={isAr ? data.mgmtTitleAr : data.mgmtTitleEn} 
              className="absolute inset-0 w-full h-full object-cover rounded-2xl shadow-lg"
            />
          </motion.div>
          
        </div>
      </div>
    </section>
  );
}
