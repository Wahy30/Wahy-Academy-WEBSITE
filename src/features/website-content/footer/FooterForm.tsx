import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { getFooter, updateFooter } from '../services';
import { QUERY_KEYS } from '../hooks';
import { Save, Loader2, Sparkles, Layers } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';

const footerSchema = z.object({
  logo: z.string().optional(),
  academyNameAr: z.string().optional(),
  academyNameEn: z.string().optional(),
  descriptionAr: z.string().min(1, 'الوصف بالعربية مطلوب'),
  descriptionEn: z.string().min(1, 'Description in English is required'),
  copyrightAr: z.string().min(1, 'حقوق النشر بالعربية مطلوبة'),
  copyrightEn: z.string().min(1, 'Copyright in English is required'),
});

type FooterFormValues = z.infer<typeof footerSchema>;

export const FooterForm: React.FC = () => {
  const queryClient = useQueryClient();
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [originalData, setOriginalData] = useState<any>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FooterFormValues>({
    resolver: zodResolver(footerSchema),
  });

  const logoValue = watch('logo');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const data = await getFooter();
        if (data) {
          setOriginalData(data);
          reset({
            logo: data.logo || '',
            academyNameAr: data.academyNameAr || '',
            academyNameEn: data.academyNameEn || '',
            descriptionAr: data.descriptionAr || '',
            descriptionEn: data.descriptionEn || '',
            copyrightAr: data.copyrightAr || '',
            copyrightEn: data.copyrightEn || '',
          });
        }
      } catch (err) {
        console.error('Failed to load footer:', err);
        toast.error(isAr ? 'فشل تحميل بيانات الفوتر' : 'Failed to load footer data');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [reset, isAr]);

  const onSubmit = async (data: FooterFormValues) => {
    setSaving(true);
    const currentUser = {
      id: user?.uid || 'admin1',
      name: user?.displayName || user?.email || 'Admin',
    };

    try {
      await updateFooter(data, currentUser, originalData);
      setOriginalData({ ...originalData, ...data });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.FOOTER });
      setSaved(true);
      toast.success(isAr ? 'تم حفظ إعدادات الفوتر بنجاح ✅' : 'Footer settings saved successfully ✅');
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
      toast.error(isAr ? 'حدث خطأ أثناء الحفظ' : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-2xl shadow-sm animate-pulse space-y-4">
        <div className="h-10 bg-gray-100 rounded-xl" />
        <div className="h-32 bg-gray-100 rounded-xl" />
        <div className="h-20 bg-gray-100 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-sm space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h2 className="text-xl font-bold text-[#0F3D36] flex items-center gap-2">
            <Layers size={22} className="text-[#C8A97E]" />
            {isAr ? 'إدارة تذييل الموقع (Footer)' : 'Footer Management'}
          </h2>
          <p className="text-gray-500 text-xs sm:text-sm mt-1">
            {isAr
              ? 'تخصيص اللوجو واسم الأكاديمية ونصوص الوصف وحقوق النشر في الفوتر.'
              : 'Customize the footer logo, academy name, description, and copyright texts.'}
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
          {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          {saving
            ? (isAr ? 'جاري الحفظ...' : 'Saving...')
            : saved
            ? (isAr ? 'تم الحفظ ✓' : 'Saved ✓')
            : (isAr ? 'حفظ التعديلات' : 'Save Changes')}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Brand & Logo Section */}
        <div className="bg-amber-50/40 border border-amber-200/70 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F3D36] flex items-center gap-2">
              <Sparkles size={16} className="text-[#C8A97E]" />
              {isAr ? 'الهوية والشعار في الفوتر' : 'Footer Branding & Logo'}
            </h3>
            <span className="text-xs text-gray-400">
              {isAr ? 'اختياري (يستخدم شعار واسم الهيدر تلقائياً إن تُرِك فارغاً)' : 'Optional (Defaults to Header logo & name if empty)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {isAr ? 'اسم الأكاديمية بالفوتر (عربي - اختياري)' : 'Footer Academy Name (Arabic - Optional)'}
              </label>
              <input
                {...register('academyNameAr')}
                placeholder={isAr ? 'يستخدم اسم الهيدر افتراضياً' : 'Defaults to Header name'}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
                dir="rtl"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {isAr ? 'اسم الأكاديمية بالفوتر (إنجليزي - اختياري)' : 'Footer Academy Name (English - Optional)'}
              </label>
              <input
                {...register('academyNameEn')}
                placeholder={isAr ? 'يستخدم اسم الهيدر افتراضياً' : 'Defaults to Header name'}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
                dir="ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">
              {isAr ? 'لوجو الفوتر (اختياري - يترك فارغاً لاستخدام لوجو الهيدر)' : 'Footer Logo (Optional - leave empty to use Header logo)'}
            </label>
            <ImageUploader
              value={logoValue}
              onChange={(url) => setValue('logo', url, { shouldValidate: true })}
              folder="website/footer"
              className="max-w-xs"
            />
          </div>
        </div>

        {/* Descriptions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isAr ? 'وصف الأكاديمية بالفوتر (بالعربية)' : 'Footer Description (Arabic)'}
            </label>
            <textarea
              {...register('descriptionAr')}
              rows={3}
              dir="rtl"
              placeholder="نبذة موجزة عن الأكاديمية تعرض في تذييل الموقع..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white resize-none"
            />
            {errors.descriptionAr && <p className="text-red-500 text-xs mt-1">{errors.descriptionAr.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isAr ? 'وصف الأكاديمية بالفوتر (بالإنجليزية)' : 'Footer Description (English)'}
            </label>
            <textarea
              {...register('descriptionEn')}
              rows={3}
              dir="ltr"
              placeholder="Brief academy overview displayed in footer..."
              className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white resize-none"
            />
            {errors.descriptionEn && <p className="text-red-500 text-xs mt-1">{errors.descriptionEn.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isAr ? 'نص حقوق النشر (بالعربية)' : 'Copyright Text (Arabic)'}
            </label>
            <input
              {...register('copyrightAr')}
              dir="rtl"
              placeholder="© وحي أكاديمي. جميع الحقوق محفوظة."
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
            />
            {errors.copyrightAr && <p className="text-red-500 text-xs mt-1">{errors.copyrightAr.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              {isAr ? 'نص حقوق النشر (بالإنجليزية)' : 'Copyright Text (English)'}
            </label>
            <input
              {...register('copyrightEn')}
              dir="ltr"
              placeholder="© Wahy Academy. All Rights Reserved."
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white"
            />
            {errors.copyrightEn && <p className="text-red-500 text-xs mt-1">{errors.copyrightEn.message}</p>}
          </div>
        </div>
      </form>
    </div>
  );
};

export default FooterForm;
