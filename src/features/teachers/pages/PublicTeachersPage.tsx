import { useEffect, useState } from 'react';
import SeoHead from '@/shared/components/seo/SeoHead';
import { SITE_URL, buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';
import { motion } from 'framer-motion';
import { useLanguageStore } from '@/shared/store/language.store';
import { getTeachers } from '../services';
import type { Teacher } from '../types';
import { TeacherCard } from '../components/TeacherCard';
import CTASection from '@/features/home/sections/CTASection';

function TeacherSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden animate-pulse border border-gray-100 p-4 space-y-4">
      <div className="w-full aspect-square bg-gray-200 rounded-2xl" />
      <div className="space-y-2">
        <div className="h-5 w-3/4 bg-gray-200 rounded-lg" />
        <div className="h-4 w-1/2 bg-gray-100 rounded-lg" />
      </div>
      <div className="flex gap-2 pt-2">
        <div className="h-8 w-8 rounded-full bg-gray-200" />
        <div className="h-8 w-8 rounded-full bg-gray-200" />
      </div>
    </div>
  );
}

export default function PublicTeachersPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTeachersData() {
      try {
        setIsLoading(true);
        const data = await getTeachers();
        setTeachers(data);
      } catch (err) {
        console.error('Failed to load teachers:', err);
        setError(isAr ? 'حدث خطأ في تحميل المعلمين' : 'Failed to load teachers');
      } finally {
        setIsLoading(false);
      }
    }
    fetchTeachersData();
  }, [isAr]);

  const containerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <>
      <SeoHead
        {...SEO_PAGES.teachers}
        language={language}
        url="/teachers"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: isAr ? 'معلمو ومعلمات القرآن الكريم في وحي أكاديمي' : 'Quran Teachers at Wahy Academy',
            url: `${SITE_URL}/teachers`,
            itemListElement: teachers.map((teacher, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              item: {
                '@type': 'Person',
                name: isAr ? teacher.nameAr : teacher.nameEn,
                jobTitle: isAr ? teacher.titleAr : teacher.titleEn,
              },
            })),
          },
          buildBreadcrumbJsonLd([
            { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
            { name: isAr ? 'المعلمون' : 'Teachers', path: '/teachers' },
          ]),
        ]}
      />

      {/* Hero Header */}
      <section className="relative bg-[#0F3D36] py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D36]/80 via-[#0F3D36]/60 to-[#0F3D36]/90" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 text-center text-white">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[#C8A97E] text-sm font-semibold tracking-wider uppercase mb-3"
          >
            {isAr ? 'فريقنا التعليمي' : 'Teaching Staff'}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            {isAr ? 'نخبة المعلمين والمحفظين' : 'Our Qualified Instructors'}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/80 max-w-xl mx-auto text-base md:text-lg"
          >
            {isAr
              ? 'معلمون مجازون ذوي خبرة عالية في تحفيظ القرآن الكريم والعلوم الشرعية'
              : 'Certified teachers with extensive experience in Quran memorization and Islamic studies'}
          </motion.p>
        </div>
      </section>

      {/* Teachers Grid Section */}
      <section className="py-16 bg-[#F8F6F3] min-h-[50vh]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <TeacherSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-16 text-red-600 bg-white rounded-3xl p-8 border border-red-100 max-w-md mx-auto">
              <p className="font-semibold">{error}</p>
            </div>
          ) : teachers.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-100 max-w-lg mx-auto">
              <span className="text-4xl mb-4 block">🎓</span>
              <p className="text-[#6B7280] text-lg font-medium">
                {isAr ? 'لا يوجد معلمون حالياً' : 'No teachers listed yet'}
              </p>
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            >
              {teachers.map((teacher) => (
                <motion.div key={teacher.id} variants={itemVariants}>
                  <TeacherCard teacher={teacher} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Shared Bottom CTA Banner */}
      <CTASection />
    </>
  );
}
