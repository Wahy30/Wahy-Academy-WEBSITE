import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import {
  ArrowLeft, ArrowRight, Save, Plus, Trash2, Image as ImageIcon,
  CheckCircle2, Layers, DollarSign, BarChart3, Star, HelpCircle,
  Search, BookOpen, Video, HelpCircle as QuestionIcon, Shield, ChevronDown, ChevronUp, UserCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';
import { getCourseById, addCourse, updateCourse, getCourses } from '../services/courses.service';
import { getTeachers } from '@/features/teachers/services';
import type { Teacher } from '@/features/teachers/types';
import type { FullCourse, CourseType, DifficultyLevel, CourseStatus } from '../types/course.types';
import { useLanguageStore } from '@/shared/store/language.store';
import CourseReviewsAdmin from '../components/CourseReviewsAdmin';
import CourseQuestionsAdmin from '../components/CourseQuestionsAdmin';

const mockUser = { id: 'admin1', name: 'Admin User' };

export default function CourseFormPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as any) || 'basic';
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const isEditMode = Boolean(id);
  const [activeTab, setActiveTab] = useState<'basic' | 'pricing' | 'stats' | 'features' | 'overview' | 'curriculum' | 'instructor' | 'reviews' | 'related' | 'faq' | 'seo'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [allCourses, setAllCourses] = useState<FullCourse[]>([]);

  const { register, handleSubmit, reset, setValue, watch, control, formState: { errors } } = useForm<FullCourse>({
    defaultValues: {
      titleAr: '',
      titleEn: '',
      shortDescriptionAr: '',
      shortDescriptionEn: '',
      slug: '',
      featuredImage: '',
      heroBgImage: '',
      introVideoUrl: '',
      category: 'قرآن كريم',
      type: 'individual',
      difficultyLevel: 'all',
      language: 'العربية',
      status: 'published',
      isFeatured: false,

      // Pricing
      price: 699,
      oldPrice: 899,
      discountPercentage: 22,
      currency: 'ر.س',
      isFree: false,
      isEnrollmentOpen: true,

      // Stats
      durationMonths: 12,
      totalLessons: 120,
      totalHours: 60,
      studentsCount: 150,
      rating: 4.9,
      reviewsCount: 128,
      hasCertificate: true,
      hasLiveSessions: true,

      // Features
      features: [
        { id: '1', icon: 'CheckCircle', titleAr: 'خطة حفظ مخصصة', titleEn: 'Custom Plan', descriptionAr: 'متابعة يومية وخطة خاصة لكل طالب', descriptionEn: 'Daily follow-up', order: 1, isActive: true }
      ],

      // Overview & Outcomes
      overviewTitleAr: 'نبذة عن الدورة',
      overviewTitleEn: 'Course Overview',
      overviewDescAr: 'تساعدك هذه الدورة على حفظ القرآن الكريم بإتقان مع التلاوة والتجويد.',
      overviewDescEn: 'This course helps you memorize the Holy Quran with Tajweed.',

      learningOutcomes: [
        { id: '1', textAr: 'حفظ القرآن الكريم كاملاً بإذن الله', textEn: 'Full Quran Memorization', order: 1 },
        { id: '2', textAr: 'تصحيح التلاوة وفق أحكام التجويد', textEn: 'Correct Tajweed recitation', order: 2 }
      ],

      // Curriculum
      stages: [
        {
          id: '1',
          titleAr: 'المرحلة الأولى: الأساس والصلابة',
          titleEn: 'Stage 1: Basics',
          descriptionAr: 'حفظ جزء عم والتمكين في أحكام التجويد الأساسية',
          descriptionEn: 'Juz Amma memorization & basic Tajweed',
          order: 1,
          lessons: [
            { id: 'l1', titleAr: 'مقدمة في أحكام النون الساكنة', titleEn: 'Introduction to Tajweed', duration: '20 دقيقة', order: 1 }
          ]
        }
      ],

      // Reviews
      reviews: [],

      // FAQs
      faqs: [
        { id: 'q1', questionAr: 'هل هذه الدورة مناسبة للمبتدئين؟', questionEn: 'Is this course suitable for beginners?', answerAr: 'نعم، تناسب جميع المستويات من المبتدئ إلى المتقدم.', answerEn: 'Yes, suitable for all levels.', order: 1 }
      ],

      // Related
      relatedCourseIds: [],

      // Buttons
      enrollBtnTextAr: 'سجّل الآن',
      enrollBtnTextEn: 'Enroll Now',
      enrollBtnUrl: '/checkout',
      studyPlanBtnTextAr: 'عرض الخطة الدراسية',
      studyPlanBtnTextEn: 'View Study Plan',
      studyPlanBtnUrl: '#curriculum',

      order: 1,
    }
  });

  const featuredImage = watch('featuredImage');
  const heroBgImage = watch('heroBgImage');
  const selectedTeacherId = watch('teacherId');

  // Field Arrays for Dynamic Repeatable Lists
  const { fields: featureFields, append: appendFeature, remove: removeFeature } = useFieldArray({ control, name: 'features' });
  const { fields: outcomeFields, append: appendOutcome, remove: removeOutcome } = useFieldArray({ control, name: 'learningOutcomes' });
  const { fields: stageFields, append: appendStage, remove: removeStage } = useFieldArray({ control, name: 'stages' });
  const { fields: faqFields, append: appendFaq, remove: removeFaq } = useFieldArray({ control, name: 'faqs' });
  const { fields: reviewFields, append: appendReview, remove: removeReview } = useFieldArray({ control, name: 'reviews' });

  useEffect(() => {
    async function initData() {
      try {
        setLoading(true);
        const [teachersData, coursesData] = await Promise.all([
          getTeachers(),
          getCourses()
        ]);
        setTeachers(teachersData);
        setAllCourses(coursesData);

        if (isEditMode && id) {
          const courseData = await getCourseById(id);
          if (courseData) {
            reset(courseData);
          }
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setLoading(false);
      }
    }
    initData();
  }, [id, isEditMode, reset]);

  const onSubmit = async (data: FullCourse) => {
    try {
      setSaving(true);
      // Auto-generate slug if empty
      if (!data.slug) {
        data.slug = (data.titleEn || data.titleAr)
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '') || `course-${Date.now()}`;
      }

      if (isEditMode && id) {
        await updateCourse(id, data, mockUser);
      } else {
        await addCourse(data, mockUser);
      }
      navigate('/dashboard/courses');
    } catch (err) {
      console.error('Error saving course:', err);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'basic', labelAr: 'المعلومات الأساسية', labelEn: 'Basic Information', icon: <BookOpen size={18} /> },
    { id: 'pricing', labelAr: 'التسعير ورسوم الدورة', labelEn: 'Pricing & Fees', icon: <DollarSign size={18} /> },
    { id: 'stats', labelAr: 'الإحصائيات والمميزات السريعة', labelEn: 'Stats & Badges', icon: <BarChart3 size={18} /> },
    { id: 'features', labelAr: 'مميزات الدورة', labelEn: 'Course Features', icon: <CheckCircle2 size={18} /> },
    { id: 'overview', labelAr: 'نبذة عن الدورة', labelEn: 'Course Overview', icon: <Layers size={18} /> },

    { id: 'curriculum', labelAr: 'الخطة الدراسية (المراحل والدروس)', labelEn: 'Curriculum & Stages', icon: <Layers size={18} /> },
    { id: 'instructor', labelAr: 'المدرس / المحفظ', labelEn: 'Instructor Selection', icon: <UserCheck size={18} /> },
    { id: 'reviews', labelAr: 'آراء الطلاب والمراجعات', labelEn: 'Student Reviews', icon: <Star size={18} /> },
    { id: 'related', labelAr: 'دورات مرتبطة', labelEn: 'Related Courses', icon: <BookOpen size={18} /> },
    { id: 'faq', labelAr: 'الأسئلة الشائعة', labelEn: 'Course FAQ', icon: <QuestionIcon size={18} /> },
    { id: 'seo', labelAr: 'إعدادات SEO والميديا والوسائط', labelEn: 'SEO & Media', icon: <ImageIcon size={18} /> },
  ];

  if (loading) {
    return (
      <div className="p-12 text-center text-gray-500">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full mx-auto mb-4" />
        {isAr ? 'جاري تحميل بيانات الدورة...' : 'Loading course data...'}
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/dashboard/courses')}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-colors"
          >
            {isAr ? <ArrowRight size={22} /> : <ArrowLeft size={22} />}
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? (isAr ? 'تعديل الدورة التعليمية' : 'Edit Course') : (isAr ? 'إضافة دورة تعليمية جديدة' : 'Create New Course')}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              {isAr ? 'إدارة كامل بيانات الدورة وتفاصيلها المتقدمة' : 'Manage full course details and public structure'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard/courses')}
            className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
          <button
            onClick={handleSubmit(onSubmit)}
            disabled={saving}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
          >
            <Save size={18} />
            {saving ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ الدورة' : 'Save Course')}
          </button>
        </div>
      </div>

      {/* ── Horizontal Tab Bar ── */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden w-full max-w-full min-w-0">
        {/* Tabs strip */}
        <div className="flex overflow-x-auto border-b border-gray-100 scrollbar-premium w-full max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap flex-shrink-0 border-b-2 transition-all duration-150 ${
                activeTab === tab.id
                  ? 'border-[#0F3D36] text-[#0F3D36] bg-[#0F3D36]/5'
                  : 'border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <span className={activeTab === tab.id ? 'text-[#0F3D36]' : 'text-gray-400'}>
                {tab.icon}
              </span>
              {isAr ? tab.labelAr : tab.labelEn}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* 1. Basic Information */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'المعلومات الأساسية' : 'Basic Information'}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم الدورة (بالعربية) *</label>
                    <input {...register('titleAr', { required: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Course Title (English) *</label>
                    <input {...register('titleEn', { required: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">وصف قصير (عربي)</label>
                    <textarea {...register('shortDescriptionAr')} rows={3} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Short Description (English)</label>
                    <textarea {...register('shortDescriptionEn')} rows={3} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">اسم الرابط (Slug)</label>
                    <input {...register('slug')} placeholder="e.g. quran-memorization" className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">التصنيف (Category)</label>
                    <input {...register('category')} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">لغة الدورة</label>
                    <input {...register('language')} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نوع الدورة (Course Type)</label>
                    <select {...register('type')} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                      <option value="individual">دراسة فردية (Individual)</option>
                      <option value="group">دراسة جماعية (Group)</option>
                      <option value="online">أونلاين (Online)</option>
                      <option value="offline">حضوري (Offline)</option>
                      <option value="hybrid">مدمج (Hybrid)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">مستوى الصعوبة</label>
                    <select {...register('difficultyLevel')} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                      <option value="all">جميع المستويات</option>
                      <option value="beginner">مبتدئ</option>
                      <option value="intermediate">متوسط</option>
                      <option value="advanced">متقدم</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">حالة النشر (Status)</label>
                    <select {...register('status')} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white">
                      <option value="published">منشور (Published)</option>
                      <option value="draft">مسودة (Draft)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t">
                  <input type="checkbox" id="isFeatured" {...register('isFeatured')} className="h-4 w-4 rounded text-indigo-600" />
                  <label htmlFor="isFeatured" className="text-sm font-semibold text-gray-900">عرض كدورة مميزة في الصفحة الرئيسية (Featured)</label>
                </div>
              </div>
            )}

            {/* 2. Pricing */}
            {activeTab === 'pricing' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'التسعير ورسوم الدورة' : 'Pricing'}</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">السعر الحالي *</label>
                    <input type="number" step="any" {...register('price', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">السعر القديم (قبل الخصم)</label>
                    <input type="number" step="any" {...register('oldPrice', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نسبة الخصم %</label>
                    <input type="number" {...register('discountPercentage', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">العملة</label>
                    <input {...register('currency')} placeholder="ر.س" className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input type="checkbox" id="isFree" {...register('isFree')} className="h-4 w-4 rounded text-indigo-600" />
                    <label htmlFor="isFree" className="text-sm font-medium text-gray-900">دورة مجانية بالكامل</label>
                  </div>
                  <div className="flex items-center gap-2 pt-6">
                    <input type="checkbox" id="isEnrollmentOpen" {...register('isEnrollmentOpen')} className="h-4 w-4 rounded text-indigo-600" />
                    <label htmlFor="isEnrollmentOpen" className="text-sm font-medium text-gray-900">التسجيل مفتوح حالياً</label>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Statistics */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'الإحصائيات والشارات السريعة' : 'Course Statistics'}</h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">المدة (بالشهور)</label>
                    <input type="number" {...register('durationMonths', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">إجمالي عدد الدروس</label>
                    <input type="number" {...register('totalLessons', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">إجمالي الساعات الدراسية</label>
                    <input type="number" {...register('totalHours', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عدد الطلاب المسجلين</label>
                    <input type="number" {...register('studentsCount', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">التقييم العام (من 5)</label>
                    <input type="number" step="0.1" max="5" {...register('rating', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عدد التقييمات / المراجعات</label>
                    <input type="number" {...register('reviewsCount', { valueAsNumber: true })} className="w-full p-2.5 border border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="hasCertificate" {...register('hasCertificate')} className="h-4 w-4 rounded text-indigo-600" />
                    <label htmlFor="hasCertificate" className="text-sm font-medium text-gray-900">تمنح شهادة معتمدة عند الإتمام</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="hasLiveSessions" {...register('hasLiveSessions')} className="h-4 w-4 rounded text-indigo-600" />
                    <label htmlFor="hasLiveSessions" className="text-sm font-medium text-gray-900">تتضمن جلسات مباشرة ودعم مباشر</label>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Features */}
            {activeTab === 'features' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="text-lg font-bold text-gray-900">{isAr ? 'مميزات الدورة (Repeatable Features)' : 'Course Features'}</h3>
                  <button
                    type="button"
                    onClick={() => appendFeature({ id: String(Date.now()), icon: 'CheckCircle', titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '', order: featureFields.length + 1, isActive: true })}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <Plus size={14} /> إضافة ميزة
                  </button>
                </div>

                <div className="space-y-4">
                  {featureFields.map((field, index) => (
                    <div key={field.id} className="p-4 border border-gray-200 rounded-xl bg-gray-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-xs text-gray-700">ميزة #{index + 1}</span>
                        <button type="button" onClick={() => removeFeature(index)} className="text-red-500 hover:text-red-700 p-1">
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input {...register(`features.${index}.titleAr`)} placeholder="العنوان بالعربي" className="p-2 border rounded-lg text-sm" />
                        <input {...register(`features.${index}.titleEn`)} placeholder="Title in English" className="p-2 border rounded-lg text-sm" />
                        <textarea {...register(`features.${index}.descriptionAr`)} rows={2} placeholder="الوصف بالعربي" className="p-2 border rounded-lg text-sm" />
                        <textarea {...register(`features.${index}.descriptionEn`)} rows={2} placeholder="Description in English" className="p-2 border rounded-lg text-sm" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Overview & Outcomes */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'نبذة عن الدورة ومخرجات التعلم' : 'Overview & Outcomes'}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان قسم النبذة (عربي)</label>
                    <input {...register('overviewTitleAr')} className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Overview Section Title (English)</label>
                    <input {...register('overviewTitleEn')} className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">نص النبذة التفصيلي (عربي)</label>
                    <textarea {...register('overviewDescAr')} rows={4} className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Overview Description (English)</label>
                    <textarea {...register('overviewDescEn')} rows={4} className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-bold text-sm text-gray-900">ماذا ستتعلم في هذه الدورة؟ (Learning Outcomes)</h4>
                    <button
                      type="button"
                      onClick={() => appendOutcome({ id: String(Date.now()), textAr: '', textEn: '', order: outcomeFields.length + 1 })}
                      className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Plus size={14} /> إضافة هدف
                    </button>
                  </div>

                  <div className="space-y-3">
                    {outcomeFields.map((field, index) => (
                      <div key={field.id} className="flex items-center gap-3">
                        <input {...register(`learningOutcomes.${index}.textAr`)} placeholder="الهدف بالعربي" className="flex-1 p-2 border rounded-lg text-sm" />
                        <input {...register(`learningOutcomes.${index}.textEn`)} placeholder="Outcome in English" className="flex-1 p-2 border rounded-lg text-sm" />
                        <button type="button" onClick={() => removeOutcome(index)} className="text-red-500 p-2">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. Curriculum */}
            {activeTab === 'curriculum' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="text-lg font-bold text-gray-900">{isAr ? 'الخطة الدراسية والمراحل (Curriculum Stages)' : 'Curriculum Stages'}</h3>
                  <button
                    type="button"
                    onClick={() => appendStage({ id: String(Date.now()), titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '', order: stageFields.length + 1, lessons: [] })}
                    className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                  >
                    <Plus size={14} /> إضافة مرحلة دراسية
                  </button>
                </div>

                <div className="space-y-6">
                  {stageFields.map((stage, stageIndex) => (
                    <div key={stage.id} className="border border-gray-200 rounded-2xl p-5 bg-gray-50/50 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-indigo-950">المرحلة الدراسية #{stageIndex + 1}</h4>
                        <button type="button" onClick={() => removeStage(stageIndex)} className="text-red-500 hover:text-red-700 text-xs flex items-center gap-1">
                          <Trash2 size={14} /> حذف المرحلة
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input {...register(`stages.${stageIndex}.titleAr`)} placeholder="عنوان المرحلة بالعربي (مثال: المرحلة الأولى)" className="p-2.5 border rounded-lg text-sm bg-white" />
                        <input {...register(`stages.${stageIndex}.titleEn`)} placeholder="Stage Title in English" className="p-2.5 border rounded-lg text-sm bg-white" />
                        <input {...register(`stages.${stageIndex}.descriptionAr`)} placeholder="الوصف المباشر للمرحلة" className="p-2.5 border rounded-lg text-sm bg-white" />
                        <input {...register(`stages.${stageIndex}.descriptionEn`)} placeholder="Stage Short Description in English" className="p-2.5 border rounded-lg text-sm bg-white" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Instructor */}
            {activeTab === 'instructor' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'اختيار المحفظ / مدرس الدورة' : 'Instructor Selection'}</h3>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">اختر المحفظ من قائمة المعلمين المعتمدين</label>
                  <select {...register('teacherId')} className="w-full p-3 border border-gray-300 rounded-xl text-sm bg-white">
                    <option value="">-- بدون مدرس محدد --</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.nameAr} ({teacher.titleAr})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedTeacherId && (
                  <div className="p-4 border border-indigo-100 bg-indigo-50/50 rounded-xl flex items-center gap-4">
                    {teachers.find(t => t.id === selectedTeacherId)?.image && (
                      <img src={teachers.find(t => t.id === selectedTeacherId)?.image} alt="" className="w-16 h-16 rounded-full object-cover" />
                    )}
                    <div>
                      <p className="font-bold text-sm text-gray-900">{teachers.find(t => t.id === selectedTeacherId)?.nameAr}</p>
                      <p className="text-xs text-indigo-700">{teachers.find(t => t.id === selectedTeacherId)?.titleAr}</p>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1">{teachers.find(t => t.id === selectedTeacherId)?.shortBioAr}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Reviews Tab */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'إدارة تقييمات ومراجعات الطلاب' : 'Student Reviews Management'}</h3>
                {isEditMode && id ? (
                  <CourseReviewsAdmin courseId={id} courseTitle={watch('titleAr') || ''} />
                ) : (
                  <p className="text-sm text-gray-500">{isAr ? 'يرجى حفظ الدورة أولاً لتتمكن من استقبال وإدارة التقييمات' : 'Please save the course first to manage student reviews'}</p>
                )}
              </div>
            )}

            {/* 8. FAQ */}
            {activeTab === 'faq' && (
              <div className="space-y-8">
                {/* Admin Live Questions Section */}
                {isEditMode && id && (
                  <div className="bg-indigo-50/40 p-5 rounded-2xl border border-indigo-100 space-y-4">
                    <h4 className="font-bold text-sm text-indigo-900">💬 أسئلة الطلاب المستلمة عبر الدورة (تفاعلية)</h4>
                    <CourseQuestionsAdmin courseId={id} courseTitle={watch('titleAr') || ''} />
                  </div>
                )}

                {/* Static FAQ Manager */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="text-lg font-bold text-gray-900">{isAr ? 'الأسئلة الشائعة الثابتة للدورة' : 'Static Course FAQ'}</h3>
                    <button
                      type="button"
                      onClick={() => appendFaq({ id: String(Date.now()), questionAr: '', questionEn: '', answerAr: '', answerEn: '', order: faqFields.length + 1 })}
                      className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium flex items-center gap-1"
                    >
                      <Plus size={14} /> إضافة سؤال
                    </button>
                  </div>

                  <div className="space-y-4">
                    {faqFields.map((field, index) => (
                      <div key={field.id} className="p-4 border border-gray-200 rounded-xl space-y-3 bg-gray-50/50">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-gray-700">سؤال #{index + 1}</span>
                          <button type="button" onClick={() => removeFaq(index)} className="text-red-500 p-1">
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input {...register(`faqs.${index}.questionAr`)} placeholder="السؤال بالعربي" className="p-2 border rounded-lg text-sm" />
                          <input {...register(`faqs.${index}.questionEn`)} placeholder="Question in English" className="p-2 border rounded-lg text-sm" />
                          <textarea {...register(`faqs.${index}.answerAr`)} rows={2} placeholder="الإجابة بالعربي" className="p-2 border rounded-lg text-sm" />
                          <textarea {...register(`faqs.${index}.answerEn`)} rows={2} placeholder="Answer in English" className="p-2 border rounded-lg text-sm" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 9. Related Courses */}
            {activeTab === 'related' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'الكورسات المقترحة المرتبطة' : 'Related Courses'}</h3>
                <p className="text-sm text-gray-500">اختر الكورسات التي تظهر في قسم "دورات أخرى قد تعجبك"</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allCourses.filter(c => c.id !== id).map((course) => (
                    <label key={course.id} className="flex items-center gap-3 p-3 border rounded-xl hover:bg-gray-50 cursor-pointer">
                      <input
                        type="checkbox"
                        value={course.id}
                        {...register('relatedCourseIds')}
                        className="h-4 w-4 rounded text-indigo-600"
                      />
                      <span className="text-sm font-medium text-gray-800">{course.titleAr}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* 10. SEO & Media */}
            {activeTab === 'seo' && (
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-gray-900 border-b pb-3">{isAr ? 'إعدادات SEO والوسائط' : 'SEO & Media'}</h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">صورة الدورة الرئيسية (Featured Image)</label>
                    <ImageUploader
                      value={featuredImage}
                      onChange={(url) => setValue('featuredImage', url)}
                      folder="courses"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">صورة خلفية الهيرو (Hero Background Image)</label>
                    <ImageUploader
                      value={heroBgImage}
                      onChange={(url) => setValue('heroBgImage', url)}
                      folder="courses"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t pt-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">رابط فيديو المعاينة (Intro Video URL)</label>
                    <input {...register('introVideoUrl')} placeholder="https://youtube.com/..." className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">عنوان ميتا (Meta Title AR)</label>
                    <input {...register('seoMetaTitleAr')} className="w-full p-2.5 border rounded-lg text-sm" />
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
