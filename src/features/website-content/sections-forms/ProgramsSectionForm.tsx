import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { getHomeSectionHeaders, updateHomeSectionHeaders } from '../services';
import { Save, BookOpen, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QUERY_KEYS } from '../hooks';

const mockUser = { id: 'admin1', name: 'Admin User' };

const schema = z.object({
  programsSubtitleAr: z.string().optional(),
  programsSubtitleEn: z.string().optional(),
  programsTitleAr: z.string().optional(),
  programsTitleEn: z.string().optional(),
  programsDescriptionAr: z.string().optional(),
  programsDescriptionEn: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export const ProgramsSectionForm: React.FC = () => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      programsSubtitleAr: 'تعلّم معنا',
      programsSubtitleEn: 'Learn With Us',
      programsTitleAr: 'برامجنا التعليمية',
      programsTitleEn: 'Our Educational Programs',
      programsDescriptionAr: 'برامج متكاملة لإتقان كتاب الله والمستويات',
      programsDescriptionEn: 'Integrated programs for mastering the Holy Quran at all levels',
    },
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const data = await getHomeSectionHeaders();
      if (data) {
        reset({
          programsSubtitleAr: data.programsSubtitleAr || 'تعلّم معنا',
          programsSubtitleEn: data.programsSubtitleEn || 'Learn With Us',
          programsTitleAr: data.programsTitleAr || 'برامجنا التعليمية',
          programsTitleEn: data.programsTitleEn || 'Our Educational Programs',
          programsDescriptionAr: data.programsDescriptionAr || 'برامج متكاملة لإتقان كتاب الله والمستويات',
          programsDescriptionEn: data.programsDescriptionEn || 'Integrated programs for mastering the Holy Quran at all levels',
        });
      }
      setLoading(false);
    };
    load();
  }, [reset]);

  const onSubmit = async (data: FormValues) => {
    setSaving(true);
    try {
      await updateHomeSectionHeaders(data, mockUser);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.HOME_SECTIONS });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-2xl shadow-sm flex items-center justify-center py-16 text-gray-400 gap-2">
        <Loader2 size={20} className="animate-spin" />
        <span className="text-sm">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-[#0F3D36] flex items-center gap-2">
            <BookOpen size={22} className="text-[#C8A97E]" />
            Educational Programs Section Header (قسم البرامج التعليمية)
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            Update the title, subtitle badge, and description displayed above the programs carousel on the homepage.
          </p>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={saving}
          className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
            saved
              ? 'bg-green-600 text-white'
              : 'bg-[#0F3D36] hover:bg-[#185047] text-white disabled:opacity-50'
          }`}
        >
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving ? 'Saving...' : saved ? 'Saved ✓' : 'Save Changes'}
        </button>
      </div>

      <form className="space-y-6">
        <div className="bg-gray-50/80 border border-gray-200/80 p-5 rounded-2xl space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Subtitle / Badge */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Subtitle Badge (Arabic) — شارة السكشن (عربي)
              </label>
              <input
                {...register('programsSubtitleAr')}
                dir="rtl"
                placeholder="تعلّم معنا"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Subtitle Badge (English) — شارة السكشن (إنجليزي)
              </label>
              <input
                {...register('programsSubtitleEn')}
                placeholder="Learn With Us"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
              />
            </div>

            {/* Main Title */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Main Title (Arabic) — العنوان الرئيسي (عربي)
              </label>
              <input
                {...register('programsTitleAr')}
                dir="rtl"
                placeholder="برامجنا التعليمية"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white font-bold focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Main Title (English) — العنوان الرئيسي (إنجليزي)
              </label>
              <input
                {...register('programsTitleEn')}
                placeholder="Our Educational Programs"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white font-bold focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Description (Arabic) — الوصف تحت العنوان (عربي)
              </label>
              <textarea
                {...register('programsDescriptionAr')}
                rows={3}
                dir="rtl"
                placeholder="برامج متكاملة لإتقان كتاب الله والمستويات"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Description (English) — الوصف تحت العنوان (إنجليزي)
              </label>
              <textarea
                {...register('programsDescriptionEn')}
                rows={3}
                placeholder="Integrated programs for mastering the Holy Quran at all levels"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none resize-none"
              />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProgramsSectionForm;
