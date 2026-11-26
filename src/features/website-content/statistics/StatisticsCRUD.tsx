import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import {
  getStatistics,
  addStatistic,
  updateStatistic,
  getStatisticsHeader,
  updateStatisticsHeader,
} from '../services';
import type { StatisticContent } from '../types';
import { Save, Type, BarChart3, Loader2, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { QUERY_KEYS } from '../hooks';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';
import LucideIconPicker from '@/shared/components/icons/LucideIconPicker';
import DynamicLucideIcon from '@/shared/components/icons/DynamicLucideIcon';

// Default 4 statistics fallback
const DEFAULT_STATS = [
  {
    key: 'students',
    defaultIcon: 'Users',
    defaultLabelAr: 'طالب وطالبة',
    defaultLabelEn: 'Students',
    defaultValueAr: '500+',
    defaultValueEn: '500+',
    order: 1,
  },
  {
    key: 'teachers',
    defaultIcon: 'Star',
    defaultLabelAr: 'معلم متخصص',
    defaultLabelEn: 'Certified Teachers',
    defaultValueAr: '20+',
    defaultValueEn: '20+',
    order: 2,
  },
  {
    key: 'courses',
    defaultIcon: 'BookOpen',
    defaultLabelAr: 'برنامج تعليمي',
    defaultLabelEn: 'Programs',
    defaultValueAr: '10+',
    defaultValueEn: '10+',
    order: 3,
  },
  {
    key: 'graduates',
    defaultIcon: 'GraduationCap',
    defaultLabelAr: 'خريج متميز',
    defaultLabelEn: 'Graduates',
    defaultValueAr: '200+',
    defaultValueEn: '200+',
    order: 4,
  },
];

const statItemSchema = z.object({
  icon: z.string().min(1, 'Icon is required'),
  titleAr: z.string().min(1, 'Required'),
  titleEn: z.string().min(1, 'Required'),
  valueAr: z.string().min(1, 'Required'),
  valueEn: z.string().min(1, 'Required'),
});

const statsFormSchema = z.object({
  sectionTitleAr: z.string().optional(),
  sectionTitleEn: z.string().optional(),
  stats: z.array(statItemSchema),
});

type StatsFormValues = z.infer<typeof statsFormSchema>;

export const StatisticsCRUD: React.FC = () => {
  const queryClient = useQueryClient();
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dbStats, setDbStats] = useState<StatisticContent[]>([]);
  const [activeIconPickerIdx, setActiveIconPickerIdx] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<StatsFormValues>({
    resolver: zodResolver(statsFormSchema),
    defaultValues: {
      sectionTitleAr: 'أرقام تعكس رسالتنا',
      sectionTitleEn: 'Numbers That Reflect Our Mission',
      stats: DEFAULT_STATS.map((s) => ({
        icon: s.defaultIcon,
        titleAr: s.defaultLabelAr,
        titleEn: s.defaultLabelEn,
        valueAr: s.defaultValueAr,
        valueEn: s.defaultValueEn,
      })),
    },
  });

  const watchedStats = watch('stats');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [data, headerData] = await Promise.all([
          getStatistics(),
          getStatisticsHeader(),
        ]);
        setDbStats(data);

        const formStats = DEFAULT_STATS.map((defStat, idx) => {
          const dbStat = data.find((d) => d.order === defStat.order || d.icon === defStat.defaultIcon) || data[idx];
          return {
            icon: dbStat?.icon || defStat.defaultIcon,
            titleAr: dbStat?.titleAr ?? dbStat?.labelAr ?? defStat.defaultLabelAr,
            titleEn: dbStat?.titleEn ?? dbStat?.labelEn ?? defStat.defaultLabelEn,
            valueAr: dbStat?.valueAr ?? dbStat?.value ?? defStat.defaultValueAr,
            valueEn: dbStat?.valueEn ?? dbStat?.value ?? defStat.defaultValueEn,
          };
        });

        reset({
          sectionTitleAr: headerData?.titleAr ?? 'أرقام تعكس رسالتنا',
          sectionTitleEn: headerData?.titleEn ?? 'Numbers That Reflect Our Mission',
          stats: formStats,
        });
      } catch (e) {
        console.error('Error loading statistics:', e);
        toast.error(isAr ? 'فشل تحميل بيانات الإحصائيات' : 'Failed to load statistics data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [reset, isAr]);

  const onSubmit = async (formData: StatsFormValues) => {
    setSaving(true);
    const currentUser = {
      id: user?.uid || 'admin',
      name: user?.displayName || user?.email || 'Admin',
    };

    try {
      // 1. Save Section Header
      await updateStatisticsHeader(
        {
          titleAr: formData.sectionTitleAr || 'أرقام تعكس رسالتنا',
          titleEn: formData.sectionTitleEn || 'Numbers That Reflect Our Mission',
        },
        currentUser
      );

      // 2. Save 4 Statistics Items
      for (let i = 0; i < DEFAULT_STATS.length; i++) {
        const defStat = DEFAULT_STATS[i];
        const item = formData.stats[i];
        const dbStat = dbStats.find((d) => d.order === defStat.order || d.icon === defStat.defaultIcon) || dbStats[i];

        const payload = {
          titleAr: item.titleAr,
          titleEn: item.titleEn,
          labelAr: item.titleAr,
          labelEn: item.titleEn,
          value: item.valueAr || item.valueEn,
          valueAr: item.valueAr,
          valueEn: item.valueEn,
          icon: item.icon || defStat.defaultIcon,
          order: defStat.order,
          isActive: true,
        };

        if (dbStat?.id) {
          await updateStatistic(dbStat.id, payload, currentUser, dbStat);
        } else {
          await addStatistic(payload, currentUser);
        }
      }

      // Invalidate react-query cache
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STATISTICS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STATISTICS_HEADER });

      setSaved(true);
      toast.success(isAr ? 'تم حفظ بيانات قسم الإحصائيات بنجاح ✅' : 'Statistics section saved successfully ✅');
      setTimeout(() => setSaved(false), 2500);

      // Reload fresh data
      const fresh = await getStatistics();
      setDbStats(fresh);
    } catch (e) {
      console.error(e);
      toast.error(isAr ? 'حدث خطأ أثناء الحفظ. يرجى المحاولة مرة أخرى.' : 'Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-2xl shadow-sm">
        <div className="animate-pulse space-y-4">
          <div className="h-20 bg-gray-100 rounded-xl" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-[#0F3D36] flex items-center gap-2">
            <BarChart3 size={22} className="text-[#C8A97E]" />
            {isAr ? 'قسم الإحصائيات (الصفحة الرئيسية)' : 'Statistics Section (Homepage)'}
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            {isAr
              ? 'تحديث عنوان القسم والبطاقات الإحصائية الأربعة والأيقونات والقيم باللغتين العربية والإنجليزية.'
              : 'Update the section title and the 4 statistics cards with icons, labels, and values in Arabic & English.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={saving}
          className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
            saved
              ? 'bg-green-600 text-white'
              : 'bg-[#0F3D36] hover:bg-[#185047] text-white disabled:opacity-50'
          }`}
        >
          {saving ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          {saving
            ? (isAr ? 'جاري الحفظ...' : 'Saving...')
            : saved
            ? (isAr ? 'تم الحفظ ✓' : 'Saved ✓')
            : (isAr ? 'حفظ التعديلات' : 'Save All')}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ── Section Title Card ── */}
        <div className="bg-amber-50/40 border border-amber-200/70 p-5 rounded-2xl space-y-3">
          <div className="flex items-center gap-2 text-[#0F3D36]">
            <Type size={18} className="text-[#C8A97E]" />
            <h3 className="text-sm font-bold">
              {isAr ? 'عنوان القسم في الصفحة الرئيسية' : 'Section Title (Homepage)'}
            </h3>
          </div>
          <p className="text-xs text-gray-500">
            {isAr
              ? 'يظهر هذا العنوان أعلى الأرقام والإحصائيات الأربعة في الصفحة الرئيسية.'
              : 'This title appears above the 4 statistics numbers on the homepage.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {isAr ? 'عنوان القسم (بالعربية)' : 'Title (Arabic)'}
              </label>
              <input
                {...register('sectionTitleAr')}
                dir="rtl"
                placeholder="أرقام تعكس رسالتنا"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {isAr ? 'عنوان القسم (بالإنجليزية)' : 'Title (English)'}
              </label>
              <input
                {...register('sectionTitleEn')}
                dir="ltr"
                placeholder="Numbers That Reflect Our Mission"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
              />
            </div>
          </div>
        </div>

        {/* ── 4 Fixed Statistics Cards ── */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
              <Sparkles size={16} className="text-[#C8A97E]" />
              {isAr ? 'بطاقات الإحصائيات (الأرقام والرموز الأربعة)' : 'Statistics Cards (4 Stats & Icons)'}
            </h3>
            <span className="text-xs text-gray-400">
              {isAr ? 'يمكنك تغيير الأيقونة والتسمية والقيمة بالعربي والإنجليزي' : 'Change icon, labels, and values in Arabic & English'}
            </span>
          </div>

          {DEFAULT_STATS.map((defStat, idx) => {
            const currentIcon = watchedStats?.[idx]?.icon || defStat.defaultIcon;
            const isPickerOpen = activeIconPickerIdx === idx;

            return (
              <div
                key={defStat.key}
                className="bg-gray-50/80 border border-gray-200/80 p-5 rounded-2xl hover:border-gray-300 transition-all space-y-4 shadow-sm"
              >
                {/* Top Row: Icon preview & change button, Index, Arabic fields, English fields */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  {/* Icon & Index & Toggle Picker (lg:col-span-2) */}
                  <div className="lg:col-span-2 flex lg:flex-col items-center justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveIconPickerIdx(isPickerOpen ? null : idx)}
                      className="group relative w-14 h-14 rounded-2xl bg-white border border-gray-200 hover:border-[#0F3D36] text-[#0F3D36] hover:bg-[#0F3D36] hover:text-white flex items-center justify-center flex-shrink-0 transition-all shadow-sm"
                      title={isAr ? 'انقر لتغيير الأيقونة' : 'Click to change icon'}
                    >
                      <DynamicLucideIcon name={currentIcon} size={24} fallback="Star" />
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#C8A97E] text-[#0F3D36] rounded-full text-[9px] font-bold flex items-center justify-center">
                        ✓
                      </span>
                    </button>

                    <div className="flex flex-col items-start lg:items-center">
                      <span className="text-xs font-bold text-[#0F3D36]">
                        {isAr ? `البطاقة #${idx + 1}` : `Card #${idx + 1}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveIconPickerIdx(isPickerOpen ? null : idx)}
                        className="text-[11px] text-[#C8A97E] hover:text-[#0F3D36] font-semibold flex items-center gap-0.5 transition-colors"
                      >
                        <span className="truncate max-w-[80px]">{currentIcon}</span>
                        {isPickerOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                      </button>
                    </div>
                  </div>

                  {/* Arabic Side (lg:col-span-5) */}
                  <div className="lg:col-span-5 bg-white/70 p-3.5 rounded-xl border border-gray-200/70 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F3D36]">
                      <span className="w-2 h-2 rounded-full bg-[#0F3D36]"></span>
                      <span>{isAr ? 'البيانات بالعربية' : 'Arabic Content'}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-7">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {isAr ? 'التسمية (بالعربية)' : 'Label (Arabic)'}
                        </label>
                        <input
                          {...register(`stats.${idx}.titleAr`)}
                          className="block w-full rounded-xl border border-gray-200 focus:border-[#0F3D36] focus:ring-2 focus:ring-[#0F3D36]/20 p-2.5 bg-white text-sm"
                          dir="rtl"
                          placeholder="مثال: طالب وطالبة"
                        />
                        {errors.stats?.[idx]?.titleAr && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.stats[idx]?.titleAr?.message}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {isAr ? 'القيمة (بالعربية)' : 'Value (Arabic)'}
                        </label>
                        <input
                          {...register(`stats.${idx}.valueAr`)}
                          className="block w-full rounded-xl border border-gray-200 focus:border-[#0F3D36] focus:ring-2 focus:ring-[#0F3D36]/20 p-2.5 bg-white text-sm font-bold text-[#0F3D36]"
                          dir="rtl"
                          placeholder="مثال: 500+ أو 30 دقيقة"
                        />
                        {errors.stats?.[idx]?.valueAr && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.stats[idx]?.valueAr?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* English Side (lg:col-span-5) */}
                  <div className="lg:col-span-5 bg-white/70 p-3.5 rounded-xl border border-gray-200/70 space-y-3">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#C8A97E]">
                      <span className="w-2 h-2 rounded-full bg-[#C8A97E]"></span>
                      <span>{isAr ? 'البيانات بالإنجليزية' : 'English Content'}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-7">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {isAr ? 'التسمية (بالإنجليزية)' : 'Label (English)'}
                        </label>
                        <input
                          {...register(`stats.${idx}.titleEn`)}
                          className="block w-full rounded-xl border border-gray-200 focus:border-[#0F3D36] focus:ring-2 focus:ring-[#0F3D36]/20 p-2.5 bg-white text-sm"
                          dir="ltr"
                          placeholder="e.g. Students"
                        />
                        {errors.stats?.[idx]?.titleEn && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.stats[idx]?.titleEn?.message}
                          </p>
                        )}
                      </div>

                      <div className="sm:col-span-5">
                        <label className="block text-xs font-semibold text-gray-700 mb-1">
                          {isAr ? 'القيمة (بالإنجليزية)' : 'Value (English)'}
                        </label>
                        <input
                          {...register(`stats.${idx}.valueEn`)}
                          className="block w-full rounded-xl border border-gray-200 focus:border-[#0F3D36] focus:ring-2 focus:ring-[#0F3D36]/20 p-2.5 bg-white text-sm font-bold text-[#0F3D36]"
                          dir="ltr"
                          placeholder="e.g. 500+ or 30 Min"
                        />
                        {errors.stats?.[idx]?.valueEn && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.stats[idx]?.valueEn?.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expandable Icon Picker for this specific card */}
                {isPickerOpen && (
                  <div className="pt-3 border-t border-gray-200/60 bg-white p-4 rounded-xl shadow-inner">
                    <LucideIconPicker
                      value={currentIcon}
                      onChange={(newIcon) => {
                        setValue(`stats.${idx}.icon`, newIcon, { shouldValidate: true });
                        setActiveIconPickerIdx(null);
                        toast.success(isAr ? `تم اختيار أيقونة ${newIcon}` : `Selected icon: ${newIcon}`);
                      }}
                      label={isAr ? `اختر أيقونة البطاقة #${idx + 1}:` : `Select Icon for Card #${idx + 1}:`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </form>
    </div>
  );
};

export default StatisticsCRUD;
