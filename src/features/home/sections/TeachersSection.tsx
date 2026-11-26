import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFeaturedTeachers, useHomeSectionHeaders } from '@/features/website-content/hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import { TeacherCard } from '@/features/teachers/components/TeacherCard';

function TeacherSkeleton() {
  return (
    <div className="bg-white rounded-3xl overflow-hidden animate-pulse p-4 space-y-4 border border-gray-100">
      <div className="w-full aspect-square bg-gray-200 rounded-2xl" />
      <div className="space-y-2">
        <div className="h-5 w-3/4 bg-gray-200 rounded-lg" />
        <div className="h-4 w-1/2 bg-gray-100 rounded-lg" />
      </div>
    </div>
  );
}

export default function TeachersSection() {
  const { data: teachers, isLoading, isError } = useFeaturedTeachers();
  const { data: homeHeaders } = useHomeSectionHeaders();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const subtitle = isAr
    ? (homeHeaders?.teachersSubtitleAr || 'فريقنا')
    : (homeHeaders?.teachersSubtitleEn || 'Our Team');

  const title = isAr
    ? (homeHeaders?.teachersTitleAr || 'كادرنا التعليمي')
    : (homeHeaders?.teachersTitleEn || 'Our Teaching Staff');

  const description = isAr
    ? (homeHeaders?.teachersDescriptionAr || 'نخبة من المعلمين المتخصصين في تعليم القرآن الكريم')
    : (homeHeaders?.teachersDescriptionEn || 'Expert teachers specialized in Quran education');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);

  useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setItemsPerView(1);
      else if (window.innerWidth < 768) setItemsPerView(2);
      else if (window.innerWidth < 1024) setItemsPerView(3);
      else setItemsPerView(4);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Reset index when itemsPerView changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [itemsPerView]);

  const total = teachers?.length ?? 0;
  const maxIndex = Math.max(0, total - itemsPerView);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  // Calculate translation: each card is 100% / itemsPerView wide
  const cardWidthPercent = 100 / itemsPerView;
  const translateX = isAr
    ? currentIndex * cardWidthPercent
    : -currentIndex * cardWidthPercent;

  const canGoPrev = isAr ? currentIndex < maxIndex : currentIndex > 0;
  const canGoNext = isAr ? currentIndex > 0 : currentIndex < maxIndex;

  return (
    <section className="py-20 bg-[#F8F6F3]">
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

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <TeacherSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-10 text-[#6B7280]">
            {isAr ? 'حدث خطأ أثناء تحميل المعلمين' : 'Error loading teachers'}
          </div>
        ) : !teachers || teachers.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[#6B7280] text-lg">
              {isAr ? 'لا يوجد معلمون متاحون حالياً' : 'No teachers available yet'}
            </p>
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
                {teachers.map((teacher) => (
                  <div
                    key={teacher.id}
                    className="flex-shrink-0 px-3"
                    style={{ width: `${cardWidthPercent}%` }}
                  >
                    <TeacherCard teacher={teacher} />
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Navigation Controls */}
            {total > itemsPerView && (
              <div className="flex items-center justify-center gap-4 mt-8">
                {/* Prev */}
                <button
                  onClick={isAr ? handleNext : handlePrev}
                  disabled={!canGoPrev}
                  className="w-10 h-10 rounded-full bg-white border border-[#E5E7EB] text-[#0F3D36] flex items-center justify-center disabled:opacity-40 hover:bg-[#0F3D36] hover:text-white transition-colors shadow-sm"
                  aria-label="Previous"
                >
                  <ChevronRight size={20} />
                </button>

                {/* Dots */}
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

                {/* Next */}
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
        {teachers && teachers.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Link
              to="/teachers"
              className="inline-flex items-center gap-2 border border-[#0F3D36] text-[#0F3D36] hover:bg-[#0F3D36] hover:text-white font-semibold px-8 py-3.5 rounded-[12px] transition-all duration-200 text-sm shadow-sm"
            >
              {isAr ? 'عرض جميع المعلمين' : 'View All Teachers'}
              <ChevronLeft size={16} className={isAr ? '' : 'rotate-180'} />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}
