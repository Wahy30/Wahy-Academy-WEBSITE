import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useFeaturedCourses, useHomeSectionHeaders } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';

function CourseSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden border border-[#E5E7EB] animate-pulse">
      <div className="w-full h-48 bg-gray-200" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-3/4 bg-gray-200 rounded-lg" />
        <div className="h-3 w-full bg-gray-100 rounded-full" />
        <div className="h-3 w-5/6 bg-gray-100 rounded-full" />
        <div className="h-8 w-20 bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}

export default function ProgramsSection() {
  const { data: courses, isLoading, isError } = useFeaturedCourses();
  const { data: homeHeaders } = useHomeSectionHeaders();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const subtitle = isAr
    ? (homeHeaders?.programsSubtitleAr || 'تعلّم معنا')
    : (homeHeaders?.programsSubtitleEn || 'Learn With Us');

  const title = isAr
    ? (homeHeaders?.programsTitleAr || 'برامجنا التعليمية')
    : (homeHeaders?.programsTitleEn || 'Our Educational Programs');

  const description = isAr
    ? (homeHeaders?.programsDescriptionAr || 'برامج متكاملة لإتقان كتاب الله والمستويات')
    : (homeHeaders?.programsDescriptionEn || 'Integrated programs for mastering the Holy Quran at all levels');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setItemsPerView(1);
      else if (window.innerWidth < 1024) setItemsPerView(2);
      else setItemsPerView(3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    setCurrentIndex(0);
  }, [itemsPerView]);

  const total = courses?.length ?? 0;
  const maxIndex = Math.max(0, total - itemsPerView);

  const handlePrev = () => setCurrentIndex((prev) => Math.max(prev - 1, 0));
  const handleNext = () => setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));

  const cardWidthPercent = 100 / itemsPerView;
  const translateX = isAr
    ? currentIndex * cardWidthPercent
    : -currentIndex * cardWidthPercent;

  const canGoPrev = isAr ? currentIndex < maxIndex : currentIndex > 0;
  const canGoNext = isAr ? currentIndex > 0 : currentIndex < maxIndex;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <p className="text-[#C8A97E] font-semibold text-sm tracking-widest uppercase mb-3">
            {subtitle}
          </p>
          <h2 className="text-3xl md:text-4xl font-bold text-[#0F3D36] mb-4">
            {title}
          </h2>
          <p className="text-[#6B7280] max-w-xl mx-auto text-base">
            {description}
          </p>
        </motion.div>

        {/* Carousel */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <CourseSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-10 text-[#6B7280]">
            {isAr ? 'حدث خطأ أثناء تحميل البرامج' : 'Error loading programs'}
          </div>
        ) : !courses || courses.length === 0 ? (
          <div className="text-center py-10 text-[#6B7280]">
            {isAr ? 'لا توجد برامج متاحة حالياً' : 'No programs available yet'}
          </div>
        ) : (
          <div className="relative">
            {/* Carousel Viewport */}
            <div className="overflow-hidden">
              <motion.div
                className="flex"
                animate={{ x: `${translateX}%` }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              >
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="flex-shrink-0 px-3"
                    style={{ width: `${cardWidthPercent}%` }}
                  >
                    <div className="group bg-white rounded-3xl overflow-hidden border border-[#E5E7EB] hover:border-[#C8A97E]/50 hover:shadow-[0_20px_60px_rgba(0,0,0,0.10)] transition-all duration-300 h-full flex flex-col">
                      {/* Course Image */}
                      <div className="relative overflow-hidden h-52 bg-gradient-to-br from-[#0F3D36]/10 to-[#C8A97E]/10">
                        {course.featuredImage ? (
                          <img
                            src={course.featuredImage}
                            alt={isAr ? course.titleAr : course.titleEn}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen size={64} className="text-[#0F3D36]/30" />
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent" />
                      </div>

                      {/* Content */}
                      <div className="p-6 flex flex-col flex-1">
                        <h3 className="font-bold text-[#1F2937] text-lg mb-2 leading-snug line-clamp-2">
                          {isAr ? course.titleAr : course.titleEn}
                        </h3>
                        <p className="text-[#6B7280] text-sm leading-relaxed mb-5 line-clamp-3 flex-1">
                          {isAr ? course.shortDescriptionAr : course.shortDescriptionEn}
                        </p>

                        <Link
                          to={`/courses/${course.id}`}
                          className="inline-flex items-center gap-1.5 text-[#0F3D36] font-semibold text-sm hover:text-[#C8A97E] transition-colors group/btn mt-auto"
                        >
                          {isAr ? 'عرض التفاصيل' : 'View Details'}
                          <ChevronLeft
                            size={16}
                            className={`transition-transform group-hover/btn:translate-x-[-3px] ${isAr ? '' : 'rotate-180'}`}
                          />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Navigation Controls */}
            {total > itemsPerView && (
              <div className="flex items-center justify-center gap-4 mt-8">
                <button
                  onClick={isAr ? handleNext : handlePrev}
                  disabled={!canGoPrev}
                  className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] text-[#0F3D36] flex items-center justify-center disabled:opacity-40 hover:bg-[#0F3D36] hover:text-white transition-colors shadow-sm"
                  aria-label="Previous"
                >
                  <ChevronRight size={20} />
                </button>

                <div className="flex gap-2">
                  {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentIndex(i)}
                      className={`rounded-full transition-all duration-300 ${
                        i === currentIndex
                          ? 'w-7 h-2.5 bg-[#0F3D36]'
                          : 'w-2.5 h-2.5 bg-[#E5E7EB] hover:bg-gray-300'
                      }`}
                      aria-label={`Go to slide ${i + 1}`}
                    />
                  ))}
                </div>

                <button
                  onClick={isAr ? handlePrev : handleNext}
                  disabled={!canGoNext}
                  className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] text-[#0F3D36] flex items-center justify-center disabled:opacity-40 hover:bg-[#0F3D36] hover:text-white transition-colors shadow-sm"
                  aria-label="Next"
                >
                  <ChevronLeft size={20} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* View All */}
        {courses && courses.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              to="/programs"
              className="inline-flex items-center gap-2 border border-[#0F3D36] text-[#0F3D36] hover:bg-[#0F3D36] hover:text-white font-semibold px-8 py-3.5 rounded-[12px] transition-all duration-200 text-sm shadow-sm"
            >
              {isAr ? 'عرض جميع البرامج والدورات' : 'View All Programs & Courses'}
              <ChevronLeft size={16} className={isAr ? '' : 'rotate-180'} />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
