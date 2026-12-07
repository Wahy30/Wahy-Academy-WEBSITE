import { useEffect, useState } from 'react';
import SeoHead from '@/shared/components/seo/SeoHead';
import { SITE_URL, buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Users, CheckCircle2, ChevronLeft } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { getCourses } from '../services/courses.service';
import type { FullCourse } from '../types/course.types';
import CTASection from '@/features/home/sections/CTASection';
import { useCurrency } from '@/shared/hooks/useCurrency';



function CourseCardSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-gray-200 animate-pulse p-4 space-y-4">
      <div className="w-full aspect-[4/3] bg-gray-200 rounded-2xl" />
      <div className="space-y-2">
        <div className="h-5 w-3/4 bg-gray-200 rounded-lg" />
        <div className="h-4 w-full bg-gray-100 rounded-lg" />
      </div>
      <div className="h-10 w-full bg-gray-200 rounded-xl pt-2" />
    </div>
  );
}

export default function PublicProgramsPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const { globalCurrency } = useCurrency();

  const [courses, setCourses] = useState<FullCourse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    async function fetchCoursesData() {
      try {
        setIsLoading(true);
        const data = await getCourses();
        const published = data.filter((c) => c.status === 'published');
        setCourses(published);
      } catch (err) {
        console.error('Failed to load courses:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchCoursesData();
  }, []);

  const filteredCourses = courses.filter((course) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'hifz') return course.category?.includes('حفظ') || course.titleAr?.includes('حفظ');
    if (selectedCategory === 'tajweed') return course.category?.includes('تجويد') || course.titleAr?.includes('تجويد');
    if (selectedCategory === 'qiraat') return course.category?.includes('قراءات') || course.titleAr?.includes('قراءات');
    if (selectedCategory === 'tafseer') return course.category?.includes('علوم') || course.titleAr?.includes('تفسير');
    return true;
  });

  return (
    <>
      <SeoHead
        {...SEO_PAGES.programs}
        language={language}
        url="/programs"
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: isAr ? 'برامج ودورات وحي أكاديمي' : 'Wahy Academy Programs & Courses',
            url: `${SITE_URL}/programs`,
            itemListElement: courses.map((course, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: isAr ? course.titleAr : course.titleEn,
              url: `${SITE_URL}/courses/${course.id}`,
            })),
          },
          buildBreadcrumbJsonLd([
            { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
            { name: isAr ? 'البرامج والدورات' : 'Programs & Courses', path: '/programs' },
          ]),
        ]}
      />

      {/* Hero Banner Header matching screenshot */}
      <section className="relative bg-[#0F3D36] py-20 overflow-hidden text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D36]/80 via-[#0F3D36]/60 to-[#0F3D36]/90" />

        {/* Breadcrumb & Title */}
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs text-white/70 mb-4 flex items-center justify-center gap-2"
          >
            <Link to="/" className="hover:text-white">{isAr ? 'الرئيسية' : 'Home'}</Link>
            <span>/</span>
            <span className="text-[#C8A97E] font-semibold">{isAr ? 'البرامج والدورات' : 'Programs'}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold mb-4"
          >
            {isAr ? 'البرامج والدورات' : 'Programs & Courses'}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-white/80 max-w-xl mx-auto text-base md:text-lg"
          >
            {isAr
              ? 'برامج تعليمية متكاملة تناسب جميع المستويات لتحقيق أهدافك في حفظ وفهم كتاب الله'
              : 'Comprehensive educational programs suitable for all levels to master the Holy Quran'}
          </motion.p>
        </div>
      </section>

      {/* Category Tabs Bar matching screenshot */}


      {/* Course Cards Grid Section */}
      <section className="py-16 bg-[#F8F6F3] min-h-[60vh]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 space-y-12">

          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-[#0F3D36]">
              {isAr ? 'جميع البرامج والدورات' : 'All Programs & Courses'}
            </h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl border border-gray-200 max-w-lg mx-auto">
              <span className="text-4xl mb-4 block">📖</span>
              <p className="text-[#6B7280] text-lg font-medium">
                {isAr ? 'لا توجد دورات ممتلئة في هذا التصنيف حالياً' : 'No courses listed in this category yet'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="group bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                    <img
                      src={
                        course.featuredImage ||
                        'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={isAr ? course.titleAr : course.titleEn}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 start-3 bg-[#0F3D36]/90 backdrop-blur-md text-[#C8A97E] text-[11px] font-bold px-3 py-1 rounded-full">
                      {course.type === 'individual' ? (isAr ? 'دراسة فردية' : 'Individual') : (isAr ? 'دراسة جماعية' : 'Group')}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-[#1F2937] text-base mb-2 line-clamp-1 group-hover:text-[#0F3D36] transition-colors">
                      {isAr ? course.titleAr : course.titleEn}
                    </h3>

                    <p className="text-gray-500 text-xs leading-relaxed mb-4 line-clamp-2 flex-1">
                      {isAr ? course.shortDescriptionAr : course.shortDescriptionEn}
                    </p>

                    {/* Metadata Specs */}
                    <div className="space-y-1 text-[11px] text-gray-500 border-t pt-3 mb-4 font-medium">
                      <div className="flex justify-between">
                        <span>{isAr ? 'المستوى:' : 'Level:'}</span>
                        <span className="font-semibold text-gray-800">{course.difficultyLevel === 'all' ? (isAr ? 'جميع المستويات' : 'All') : course.difficultyLevel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{isAr ? 'المدة:' : 'Duration:'}</span>
                        <span className="font-semibold text-gray-800">{course.durationMonths || 12} {isAr ? 'شهر' : 'months'}</span>
                      </div>
                    </div>

                    {/* Footer price & link button matching screenshot */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 mt-auto">
                      <div className="font-bold text-[#0F3D36] text-sm">
                        {course.isFree ? (isAr ? 'مجاناً' : 'Free') : `${course.price} ${globalCurrency}`}
                      </div>
                      <Link
                        to={`/courses/${course.id}`}
                        className="bg-[#0F3D36] hover:bg-[#18584f] text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                      >
                        {isAr ? 'عرض التفاصيل' : 'View Details'}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quick Value Badges strip matching screenshot */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12 border-t border-gray-200">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 text-center space-y-2">
              <Users size={24} className="text-[#C8A97E] mx-auto" />
              <h4 className="font-bold text-sm text-[#0F3D36]">{isAr ? 'كادر تعليمي متميز' : 'Expert Instructors'}</h4>
              <p className="text-[11px] text-gray-500">{isAr ? 'معلمون متخصصون ذوو خبرة وكفاءة عالية' : 'Qualified certified teachers'}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 text-center space-y-2">
              <BookOpen size={24} className="text-[#C8A97E] mx-auto" />
              <h4 className="font-bold text-sm text-[#0F3D36]">{isAr ? 'مرونة في التعلم' : 'Flexible Learning'}</h4>
              <p className="text-[11px] text-gray-500">{isAr ? 'تعلم عن بعد في الوقت الذي يناسبك' : 'Learn online at your own pace'}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 text-center space-y-2">
              <CheckCircle2 size={24} className="text-[#C8A97E] mx-auto" />
              <h4 className="font-bold text-sm text-[#0F3D36]">{isAr ? 'متابعة مستمرة' : 'Continuous Follow-up'}</h4>
              <p className="text-[11px] text-gray-500">{isAr ? 'متابعة دورية لضمان تحقيق أفضل النتائج' : 'Regular tests & follow-up'}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 text-center space-y-2">
              <Award size={24} className="text-[#C8A97E] mx-auto" />
              <h4 className="font-bold text-sm text-[#0F3D36]">{isAr ? 'شهادة معتمدة' : 'Accredited Certificate'}</h4>
              <p className="text-[11px] text-gray-500">{isAr ? 'شهادات معتمدة لكل طالب بعد إتمام البرنامج' : 'Certified diploma after completion'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Shared Bottom CTA Banner */}
      <CTASection />
    </>
  );
}
