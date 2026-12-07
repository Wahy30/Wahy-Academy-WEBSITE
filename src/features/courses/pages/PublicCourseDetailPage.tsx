import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import SeoHead from '@/shared/components/seo/SeoHead';
import { SITE_URL, buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { motion } from 'framer-motion';
import {
  Star, Clock, BookOpen, GraduationCap, Globe, Award, Video, ShieldCheck,
  CheckCircle2, ChevronRight, ChevronLeft, ChevronUp, ChevronDown, UserCheck, HelpCircle, PhoneCall,
  Lock, Share2, Play, MessageSquarePlus, PenSquare
} from 'lucide-react';
import { FaCcVisa, FaCcMastercard, FaCcPaypal, FaCcAmex } from 'react-icons/fa';
import { useLanguageStore } from '@/shared/store/language.store';
import { getCourseById, getCourseBySlug, getCourses } from '../services/courses.service';
import { getTeacherById } from '@/features/teachers/services';
import { getCourseReviews, getCourseVisibleQuestions } from '../services/interactions.service';
import type { Teacher } from '@/features/teachers/types';
import type { FullCourse } from '../types/course.types';
import type { CourseSubmittedReview, CourseSubmittedQuestion } from '../types/interactions.types';
import { TeacherCard } from '@/features/teachers/components/TeacherCard';
import ReviewSubmitModal from '../components/ReviewSubmitModal';
import QuestionSubmitModal from '../components/QuestionSubmitModal';
import { useCurrency } from '@/shared/hooks/useCurrency';

export default function PublicCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const { globalCurrency } = useCurrency();

  const [course, setCourse] = useState<FullCourse | null>(null);
  const [instructor, setInstructor] = useState<Teacher | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<FullCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'outcomes' | 'curriculum' | 'reviews' | 'faq'>('overview');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Dynamic user-submitted content
  const [approvedReviews, setApprovedReviews] = useState<CourseSubmittedReview[]>([]);
  const [visibleFaqs, setVisibleFaqs] = useState<CourseSubmittedQuestion[]>([]);

  // Modal states
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!id) return;
      try {
        setLoading(true);
        // Try fetching by ID first, then by slug
        let data = await getCourseById(id);
        if (!data) {
          data = await getCourseBySlug(id);
        }

        if (data && data.status === 'published') {
          setCourse(data);

          // Fetch instructor if teacherId exists
          if (data.teacherId) {
            const teacherData = await getTeacherById(data.teacherId);
            setInstructor(teacherData);
          }

          // Fetch related courses
          const all = await getCourses();
          const published = all.filter(c => c.status === 'published');
          if (data.relatedCourseIds && data.relatedCourseIds.length > 0) {
            setRelatedCourses(published.filter(c => data.relatedCourseIds?.includes(c.id)));
          } else {
            setRelatedCourses(published.filter(c => c.id !== data.id).slice(0, 4));
          }
        } else {
          setCourse(null);
        }
      } catch (err) {
        console.error('Failed to load course details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  // Load approved reviews and visible FAQs
  useEffect(() => {
    if (!id) return;
    getCourseReviews(id).then(setApprovedReviews).catch(console.error);
    getCourseVisibleQuestions(id).then(setVisibleFaqs).catch(console.error);
  }, [id]);

  if (loading) {
    return (
      <div className="py-32 text-center bg-[#F8F6F3]">
        <div className="animate-spin w-10 h-10 border-4 border-[#0F3D36] border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-gray-600">{isAr ? 'جاري تحميل تفاصيل الدورة...' : 'Loading course details...'}</p>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="py-32 text-center bg-[#F8F6F3]">
        <h2 className="text-2xl font-bold text-[#0F3D36] mb-4">{isAr ? 'الدورة غير موجودة' : 'Course Not Found'}</h2>
        <Link to="/programs" className="text-indigo-600 font-semibold hover:underline">
          {isAr ? 'العودة للبرامج والدورات' : 'Back to Programs'}
        </Link>
      </div>
    );
  }

  const title = isAr ? course.titleAr : course.titleEn;
  const description = (isAr ? course.shortDescriptionAr : course.shortDescriptionEn || '').slice(0, 155);
  const coursePath = `/courses/${course.id}`;
  const courseUrl = `${SITE_URL}${coursePath}`;
  const instructorName = instructor
    ? isAr
      ? instructor.nameAr
      : instructor.nameEn
    : undefined;

  const avgRating =
    approvedReviews.length > 0
      ? Number(
          (
            approvedReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
            approvedReviews.length
          ).toFixed(1)
        )
      : undefined;

  return (
    <>
      <SeoHead
        titleAr={`${course.titleAr} | تحفيظ القرآن أونلاين`}
        titleEn={`${course.titleEn} | Online Quran Course`}
        descriptionAr={(course.shortDescriptionAr || '').slice(0, 155)}
        descriptionEn={(course.shortDescriptionEn || '').slice(0, 155)}
        image={course.featuredImage || undefined}
        imageAlt={title}
        url={coursePath}
        type="article"
        language={language}
        jsonLd={[
          {
            '@context': 'https://schema.org',
            '@type': 'Course',
            name: title,
            description,
            url: courseUrl,
            provider: {
              '@type': 'EducationalOrganization',
              name: isAr ? 'وحي أكاديمي' : 'Wahy Academy',
              url: SITE_URL,
            },
            instructor: instructorName
              ? {
                  '@type': 'Person',
                  name: instructorName,
                }
              : undefined,
            aggregateRating:
              approvedReviews.length > 0 && avgRating
                ? {
                    '@type': 'AggregateRating',
                    ratingValue: avgRating,
                    reviewCount: approvedReviews.length,
                  }
                : undefined,
          },
          buildBreadcrumbJsonLd([
            { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
            { name: isAr ? 'البرامج والدورات' : 'Programs', path: '/programs' },
            { name: title, path: coursePath },
          ]),
        ]}
      />

      {/* Breadcrumb Header */}
      <div className="bg-[#0F3D36] border-b border-white/10 pt-24 pb-4">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 text-xs text-white/70 flex items-center gap-2">
          <Link to="/" className="hover:text-white">{isAr ? 'الرئيسية' : 'Home'}</Link>
          <span>/</span>
          <Link to="/programs" className="hover:text-white">{isAr ? 'البرامج والدورات' : 'Programs'}</Link>
          <span>/</span>
          <span className="text-[#C8A97E] font-medium">{title}</span>
        </div>
      </div>

      {/* Hero Header Section matching screenshot */}
      <section className="bg-[#0F3D36] py-12 text-white relative overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Image/Video Preview (matching screenshot layout) */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 aspect-[4/3] group">
                <img
                  src={course.featuredImage || 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?auto=format&fit=crop&w=800&q=80'}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                {/* Badge top right */}
                <div className="absolute top-4 start-4 bg-[#0F3D36]/90 backdrop-blur-md border border-white/20 text-[#C8A97E] text-xs font-semibold px-3 py-1.5 rounded-full">
                  {course.type === 'individual' ? (isAr ? 'دراسة فردية' : 'Individual') : (isAr ? 'دراسة جماعية' : 'Group')}
                </div>

                {/* Play Button if video exists */}
                {course.introVideoUrl && (
                  <a
                    href={course.introVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-16 h-16 rounded-full bg-white/90 text-[#0F3D36] flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
                      <Play size={24} className="fill-[#0F3D36] ms-1" />
                    </div>
                  </a>
                )}
              </div>

              {/* Dynamic Quick Badges below image */}
              <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-center">
                {course.hasCertificate && (
                  <div className="bg-white/5 border border-white/10 p-2.5 rounded-2xl flex-1 min-w-[90px]">
                    <Award size={18} className="text-[#C8A97E] mx-auto mb-1" />
                    <p className="text-[10px] text-white/80">{isAr ? 'شهادة معتمدة' : 'Certificate'}</p>
                  </div>
                )}
                {course.type === 'individual' && (
                  <div className="bg-white/5 border border-white/10 p-2.5 rounded-2xl flex-1 min-w-[90px]">
                    <UserCheck size={18} className="text-[#C8A97E] mx-auto mb-1" />
                    <p className="text-[10px] text-white/80">{isAr ? 'متابعة فردية' : '1-on-1 Support'}</p>
                  </div>
                )}
                {course.hasLiveSessions && (
                  <div className="bg-white/5 border border-white/10 p-2.5 rounded-2xl flex-1 min-w-[90px]">
                    <Video size={18} className="text-[#C8A97E] mx-auto mb-1" />
                    <p className="text-[10px] text-white/80">{isAr ? 'بث مباشر' : 'Live Sessions'}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Title & Key Details */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-6">
              <span className="inline-block bg-[#C8A97E]/20 text-[#C8A97E] border border-[#C8A97E]/30 text-xs font-semibold px-4 py-1.5 rounded-full">
                {course.category}
              </span>

              <h1 className="text-3xl md:text-5xl font-bold leading-tight">{title}</h1>

              <p className="text-white/80 text-base md:text-lg leading-relaxed">{description}</p>

              {/* Rating */}
              <div className="flex items-center gap-2 text-sm text-white/90">
                <div className="flex text-[#C8A97E]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} className="fill-[#C8A97E]" />
                  ))}
                </div>
                <span className="font-bold">{course.rating || 4.9}</span>
                <span className="text-white/60">({course.reviewsCount || 128} {isAr ? 'تقييم' : 'reviews'})</span>
              </div>

              {/* Stats Bar (Grid of 4) matching screenshot */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                <div>
                  <GraduationCap size={20} className="text-[#C8A97E] mx-auto mb-1" />
                  <p className="text-xs text-white/60">{isAr ? 'المستوى' : 'Level'}</p>
                  <p className="text-sm font-bold text-white mt-0.5">{course.difficultyLevel === 'all' ? (isAr ? 'جميع المستويات' : 'All Levels') : course.difficultyLevel}</p>
                </div>
                <div>
                  <Clock size={20} className="text-[#C8A97E] mx-auto mb-1" />
                  <p className="text-xs text-white/60">{isAr ? 'المدة' : 'Duration'}</p>
                  <p className="text-sm font-bold text-white mt-0.5">{course.durationMonths || 12} {isAr ? 'شهر' : 'months'}</p>
                </div>
                <div>
                  <BookOpen size={20} className="text-[#C8A97E] mx-auto mb-1" />
                  <p className="text-xs text-white/60">{isAr ? 'عدد الدروس' : 'Lessons'}</p>
                  <p className="text-sm font-bold text-white mt-0.5">{course.totalLessons || 120} {isAr ? 'درس' : 'lessons'}</p>
                </div>
                <div>
                  <Globe size={20} className="text-[#C8A97E] mx-auto mb-1" />
                  <p className="text-xs text-white/60">{isAr ? 'اللغة' : 'Language'}</p>
                  <p className="text-sm font-bold text-white mt-0.5">{course.language || 'العربية'}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to={`/checkout?courseId=${course.id}`}
                  className="bg-[#C8A97E] hover:bg-[#b8956a] text-[#0F3D36] font-bold px-8 py-3.5 rounded-xl transition-all shadow-lg text-base"
                >
                  {isAr ? (course.enrollBtnTextAr || 'سجّل الآن') : (course.enrollBtnTextEn || 'Enroll Now')}
                </Link>
                <Link
                  to={`/checkout?courseId=${course.id}&trial=true`}
                  className="bg-transparent hover:bg-white/5 text-[#C8A97E] border border-[#C8A97E] font-bold px-8 py-3.5 rounded-xl transition-all text-base"
                >
                  {isAr ? 'احجز حصة تجريبية 🎁' : 'Book Free Trial 🎁'}
                </Link>
                <a
                  href={course.studyPlanBtnUrl || '#curriculum'}
                  className="border border-white/30 hover:bg-white/10 text-white font-semibold px-8 py-3.5 rounded-xl transition-all text-base"
                >
                  {isAr ? (course.studyPlanBtnTextAr || 'عرض الخطة الدراسية') : (course.studyPlanBtnTextEn || 'View Study Plan')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout (Tabs + Sticky Sidebar) matching screenshot */}
      <section className="py-16 bg-[#F8F6F3]">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left Content Area (8 Cols) */}
            <div className="lg:col-span-8 space-y-12">

              {/* Navigation Tabs Header */}
              {/* <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-sm flex flex-wrap gap-2">
                {[
                  { id: 'overview', labelAr: 'نبذة عن الدورة', labelEn: 'Overview' },
                  { id: 'outcomes', labelAr: 'ماذا ستتعلم', labelEn: 'What You Learn' },
                  { id: 'curriculum', labelAr: 'الخطة الدراسية', labelEn: 'Curriculum' },
                  { id: 'reviews', labelAr: `المراجعات (${course.reviewsCount || 128})`, labelEn: 'Reviews' },
                  { id: 'faq', labelAr: 'الأسئلة الشائعة', labelEn: 'FAQ' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`px-5 py-3 rounded-xl text-sm font-bold transition-all ${
                      activeTab === tab.id
                        ? 'bg-[#0F3D36] text-white shadow-md'
                        : 'text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {isAr ? tab.labelAr : tab.labelEn}
                  </button>
                ))}
              </div> */}

              {/* 1. Overview */}
              <div id="overview" className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-bold text-[#0F3D36]">
                  {isAr ? (course.overviewTitleAr || 'نبذة عن الدورة') : (course.overviewTitleEn || 'Course Overview')}
                </h2>
                <p className="text-gray-700 leading-relaxed text-base whitespace-pre-line">
                  {isAr ? (course.overviewDescAr || course.shortDescriptionAr) : (course.overviewDescEn || course.shortDescriptionEn)}
                </p>

                {/* Features Grid inside Overview */}
                {course.features && course.features.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6 border-t border-gray-100">
                    {course.features.map((feat) => (
                      <div key={feat.id} className="p-4 rounded-2xl bg-[#F8F6F3] border border-gray-200/80 text-center">
                        <CheckCircle2 size={24} className="text-[#C8A97E] mx-auto mb-2" />
                        <h4 className="font-bold text-sm text-[#0F3D36] mb-1">{isAr ? feat.titleAr : feat.titleEn}</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">{isAr ? feat.descriptionAr : feat.descriptionEn}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. What You Will Learn */}
              <div id="outcomes" className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-bold text-[#0F3D36]">{isAr ? 'ماذا ستتعلم في هذه الدورة؟' : 'What You Will Learn'}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(course.learningOutcomes || []).map((outcome) => (
                    <div key={outcome.id} className="flex items-start gap-3 p-3 bg-green-50/50 rounded-xl border border-green-100">
                      <CheckCircle2 size={20} className="text-[#0F3D36] shrink-0 mt-0.5" />
                      <span className="text-sm font-medium text-gray-800">{isAr ? outcome.textAr : outcome.textEn}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Curriculum Stages matching screenshot */}
              <div id="curriculum" className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <h2 className="text-2xl font-bold text-[#0F3D36]">{isAr ? 'الخطة الدراسية' : 'Curriculum & Stages'}</h2>

                <div className="space-y-6">
                  {(course.stages || []).map((stage, idx) => (
                    <div key={stage.id} className="border border-gray-200 rounded-2xl p-6 bg-[#F8F6F3]/50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-[#C8A97E] bg-[#C8A97E]/10 px-3 py-1 rounded-full">
                          {isAr ? `المرحلة ${idx + 1}` : `Stage ${idx + 1}`}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">
                          {stage.lessons?.length || 0} {isAr ? 'دروس' : 'lessons'}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0F3D36] mb-1">{isAr ? stage.titleAr : stage.titleEn}</h3>
                      <p className="text-xs text-gray-600 mb-4">{isAr ? stage.descriptionAr : stage.descriptionEn}</p>

                      {/* Lessons List */}
                      <div className="space-y-2 pt-2 border-t border-gray-200/60">
                        {(stage.lessons || []).map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-200/80 text-sm">
                            <div className="flex items-center gap-3">
                              <BookOpen size={16} className="text-[#C8A97E]" />
                              <span className="font-medium text-gray-800">{isAr ? lesson.titleAr : lesson.titleEn}</span>
                            </div>
                            <span className="text-xs text-gray-400 font-mono">{lesson.duration}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. Student Reviews */}
              <div id="reviews" className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <h2 className="text-2xl font-bold text-[#0F3D36]">{isAr ? 'آراء الطلاب' : 'Student Reviews'}</h2>
                  <button
                    onClick={() => setReviewModalOpen(true)}
                    className="flex items-center gap-2 bg-[#C8A97E] hover:bg-[#b8956a] text-[#0F3D36] font-bold text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
                  >
                    <PenSquare size={16} />
                    {isAr ? 'قيّم الدورة' : 'Rate This Course'}
                  </button>
                </div>

                {/* Static embedded reviews from course data */}
                {(course.reviews || []).length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(course.reviews || []).filter(r => r.isPublished).map((review) => (
                      <div key={review.id} className="p-5 rounded-2xl bg-[#F8F6F3] border border-gray-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex text-[#C8A97E]">
                            {[...Array(review.rating || 5)].map((_, i) => (
                              <Star key={i} size={14} className="fill-[#C8A97E]" />
                            ))}
                          </div>
                          <span className="text-[10px] text-gray-400">{review.date}</span>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed italic">"{isAr ? review.reviewAr : review.reviewEn}"</p>
                        <p className="font-bold text-xs text-[#0F3D36] border-t border-gray-100 pt-2">{review.studentName}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Dynamic approved reviews from Firestore */}
                {approvedReviews.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {approvedReviews.map((review) => (
                      <div key={review.id} className="p-5 rounded-2xl bg-[#F8F6F3] border border-gray-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex text-[#C8A97E]">
                            {[...Array(review.rating)].map((_, i) => (
                              <Star key={i} size={14} className="fill-[#C8A97E]" />
                            ))}
                          </div>
                          <span className="text-[10px] text-gray-400">
                            {new Date(review.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US')}
                          </span>
                        </div>
                        <p className="text-xs text-gray-700 leading-relaxed italic">"{review.comment}"</p>
                        <p className="font-bold text-xs text-[#0F3D36] border-t border-gray-100 pt-2">{review.studentName}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Empty state */}
                {(course.reviews || []).length === 0 && approvedReviews.length === 0 && (
                  <div className="text-center py-10 bg-[#F8F6F3] rounded-2xl border border-gray-100">
                    <Star size={32} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm font-medium">
                      {isAr ? 'كن أول من يقيّم هذه الدورة!' : 'Be the first to review this course!'}
                    </p>
                    <button
                      onClick={() => setReviewModalOpen(true)}
                      className="mt-4 text-[#0F3D36] font-semibold text-sm underline hover:text-[#C8A97E] transition-colors"
                    >
                      {isAr ? 'اكتب تقييمك الآن' : 'Write your review now'}
                    </button>
                  </div>
                )}
              </div>

              {/* 5. FAQ Accordion */}
              <div id="faq" className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <h2 className="text-2xl font-bold text-[#0F3D36]">{isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}</h2>
                  <button
                    onClick={() => setQuestionModalOpen(true)}
                    className="flex items-center gap-2 border border-[#0F3D36] text-[#0F3D36] hover:bg-[#0F3D36] hover:text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
                  >
                    <MessageSquarePlus size={16} />
                    {isAr ? 'اطرح سؤالاً' : 'Ask a Question'}
                  </button>
                </div>

                {/* Static FAQs from course data */}
                {(course.faqs || []).length > 0 && (
                  <div className="space-y-3">
                    {(course.faqs || []).map((faq, idx) => (
                      <div key={faq.id} className="border border-gray-200 rounded-2xl overflow-hidden">
                        <button
                          onClick={() => setOpenFaqIndex(openFaqIndex === idx ? null : idx)}
                          className="w-full p-4 text-start font-bold text-sm text-[#0F3D36] flex items-center justify-between bg-gray-50/50 hover:bg-gray-100/50"
                        >
                          <span>{isAr ? faq.questionAr : faq.questionEn}</span>
                          {openFaqIndex === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openFaqIndex === idx && (
                          <div className="p-4 bg-white text-sm text-gray-600 leading-relaxed border-t border-gray-100">
                            {isAr ? faq.answerAr : faq.answerEn}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Dynamic visible FAQs from Firestore */}
                {visibleFaqs.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs text-[#C8A97E] font-semibold uppercase tracking-wider">
                      {isAr ? 'أسئلة من الطلاب' : 'Student Questions'}
                    </p>
                    {visibleFaqs.map((faq, idx) => {
                      const faqKey = `dynamic-${idx}`;
                      const dynamicIdx = (course.faqs?.length || 0) + idx + 1000;
                      return (
                        <div key={faq.id} className="border border-[#C8A97E]/30 rounded-2xl overflow-hidden">
                          <button
                            onClick={() => setOpenFaqIndex(openFaqIndex === dynamicIdx ? null : dynamicIdx)}
                            className="w-full p-4 text-start font-bold text-sm text-[#0F3D36] flex items-center justify-between bg-[#C8A97E]/5 hover:bg-[#C8A97E]/10"
                          >
                            <span>{isAr ? faq.questionAr : faq.questionEn}</span>
                            {openFaqIndex === dynamicIdx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </button>
                          {openFaqIndex === dynamicIdx && (
                            <div className="p-4 bg-white text-sm text-gray-600 leading-relaxed border-t border-[#C8A97E]/20">
                              {isAr ? faq.answerAr : faq.answerEn}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Empty state */}
                {(course.faqs || []).length === 0 && visibleFaqs.length === 0 && (
                  <div className="text-center py-10 bg-[#F8F6F3] rounded-2xl border border-gray-100">
                    <HelpCircle size={32} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 text-sm font-medium">
                      {isAr ? 'لا توجد أسئلة بعد، كن أول من يسأل!' : 'No questions yet, be the first to ask!'}
                    </p>
                    <button
                      onClick={() => setQuestionModalOpen(true)}
                      className="mt-4 text-[#0F3D36] font-semibold text-sm underline hover:text-[#C8A97E] transition-colors"
                    >
                      {isAr ? 'اطرح سؤالك الآن' : 'Ask your question now'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Sticky Sidebar (4 Cols) matching screenshot */}
            <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-6">

              {/* Pricing Card */}
              <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-lg space-y-6">
                <div>
                  <p className="text-xs text-gray-500 font-semibold mb-1">{isAr ? 'رسوم الدورة' : 'Course Fee'}</p>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-[#0F3D36]">
                      {course.isFree ? (isAr ? 'مجاناً' : 'Free') : `${course.price} ${globalCurrency}`}
                    </span>
                    {course.oldPrice && (
                      <span className="text-sm text-gray-400 line-through font-mono">
                        {course.oldPrice} {globalCurrency}
                      </span>
                    )}
                    {course.discountPercentage && (
                      <span className="bg-green-100 text-green-800 text-xs font-bold px-2.5 py-1 rounded-full">
                        خصم {course.discountPercentage}%
                      </span>
                    )}
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="space-y-3 pt-2">
                  <Link
                    to={`/checkout?courseId=${course.id}`}
                    className="w-full bg-[#C8A97E] hover:bg-[#b8956a] text-[#0F3D36] font-bold py-3.5 rounded-xl transition-colors text-center block text-sm shadow-md animate-pulse"
                  >
                    {isAr ? (course.enrollBtnTextAr || 'سجّل الآن') : (course.enrollBtnTextEn || 'Enroll Now')}
                  </Link>
                  <Link
                    to={`/checkout?courseId=${course.id}&trial=true`}
                    className="w-full bg-[#0F3D36] hover:bg-[#185047] text-white font-bold py-3.5 rounded-xl transition-colors text-center block text-sm shadow-md"
                  >
                    {isAr ? 'احجز حصة تجريبية مجانية 🎁' : 'Book Free Trial Lesson 🎁'}
                  </Link>
                  <a
                    href="/contact"
                    aria-label={isAr ? 'حجز استشارة مجانية' : 'Book a Free Consultation'}
                    className="w-full border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-xl transition-colors text-center block text-xs flex items-center justify-center gap-2"
                  >
                    <PhoneCall size={14} className="text-[#C8A97E]" />
                    {isAr ? 'احجز استشارة مجانية' : 'Book Free Consultation'}
                  </a>
                </div>

                {/* Guarantee & Payment Badges */}
                <div className="pt-4 border-t border-gray-100 text-center space-y-3">
                  <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                    <ShieldCheck size={16} className="text-green-600" />
                    <span>{isAr ? 'دفع آمن 100%' : '100% Secure Payment'}</span>
                  </div>
                  <div className="flex items-center justify-center gap-3 bg-gray-50/50 px-4 py-1.5 rounded-full border border-gray-100">
                    <FaCcVisa className="text-[#1434CB] text-2xl opacity-75 hover:opacity-100 transition-opacity" />
                    <FaCcMastercard className="text-2xl opacity-75 hover:opacity-100 transition-opacity" />
                    <FaCcPaypal className="text-[#003087] text-2xl opacity-75 hover:opacity-100 transition-opacity" />
                    <FaCcAmex className="text-[#006FCF] text-2xl opacity-75 hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>

              {/* Instructor Card Section */}
              {instructor && (
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm text-center space-y-4">
                  <p className="text-xs font-bold text-[#C8A97E] uppercase tracking-wider">{isAr ? 'مدرس الدورة' : 'Instructor'}</p>
                  <img
                    src={instructor.image}
                    alt={instructor.nameAr}
                    className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-[#C8A97E]"
                  />
                  <div>
                    <h4 className="font-bold text-base text-[#0F3D36]">{isAr ? instructor.nameAr : instructor.nameEn}</h4>
                    <p className="text-xs text-[#C8A97E] font-medium mt-1">{isAr ? instructor.titleAr : instructor.titleEn}</p>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">
                    {isAr ? instructor.shortBioAr : instructor.shortBioEn}
                  </p>
                  {/* <Link
                    to="/teachers"
                    className="inline-block border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
                  >
                    {isAr ? 'عرض ملف المعلم' : 'View Profile'}
                  </Link> */}
                </div>
              )}
            </div>
          </div>

          {/* Related Courses Carousel */}
          {relatedCourses.length > 0 && (
            <div className="mt-20 space-y-8">
              <div className="text-center">
                <h2 className="text-2xl md:text-3xl font-bold text-[#0F3D36]">
                  {isAr ? 'دورات أخرى قد تعجبك' : 'Related Courses You May Like'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedCourses.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/courses/${rel.id}`}
                    className="bg-white rounded-3xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition-all group"
                  >
                    <div className="aspect-[4/3] relative overflow-hidden bg-gray-100">
                      <img src={rel.featuredImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <span className="absolute top-3 start-3 bg-[#0F3D36] text-[#C8A97E] text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {rel.type}
                      </span>
                    </div>
                    <div className="p-4 space-y-2">
                      <h4 className="font-bold text-sm text-[#0F3D36] line-clamp-1">{isAr ? rel.titleAr : rel.titleEn}</h4>
                      <div className="flex items-center justify-between text-xs pt-2 border-t text-gray-500 font-bold">
                        <span>{rel.price} {globalCurrency}</span>
                        <span className="text-[#C8A97E]">⭐ {rel.rating || 4.9}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Review Submit Modal */}
      <ReviewSubmitModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        courseId={course.id}
        courseTitleAr={course.titleAr}
        courseTitleEn={course.titleEn}
      />

      {/* Question Submit Modal */}
      <QuestionSubmitModal
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        courseId={course.id}
        courseTitleAr={course.titleAr}
        courseTitleEn={course.titleEn}
      />
    </>
  );
}
