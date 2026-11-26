import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { toast } from 'react-hot-toast';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { getAboutPageSettings, upsertAboutPageSettings } from '@/features/website-content/about.service';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';

const schema = z.object({
  heroTitleAr: z.string().min(1, 'مطلوب'),
  heroTitleEn: z.string().min(1, 'Required'),
  heroSubtitleAr: z.string().min(1, 'مطلوب'),
  heroSubtitleEn: z.string().min(1, 'Required'),
  heroBreadcrumbAr: z.string().min(1, 'مطلوب'),
  heroBreadcrumbEn: z.string().min(1, 'Required'),
  heroBgImage: z.string().min(1, 'الصورة مطلوبة / Image required'),
});

type FormData = z.infer<typeof schema>;

export default function HeroCMS() {
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';
  const [isLoading, setIsLoading] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    getAboutPageSettings().then((data) => {
      if (data) {
        setInitialData(data);
        reset({
          heroTitleAr: data.heroTitleAr || '',
          heroTitleEn: data.heroTitleEn || '',
          heroSubtitleAr: data.heroSubtitleAr || '',
          heroSubtitleEn: data.heroSubtitleEn || '',
          heroBreadcrumbAr: data.heroBreadcrumbAr || '',
          heroBreadcrumbEn: data.heroBreadcrumbEn || '',
          heroBgImage: data.heroBgImage || '',
        });
      }
    });
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setIsLoading(true);
    try {
      await upsertAboutPageSettings(data, { id: user.uid, name: user.displayName ?? user.email ?? user.uid }, initialData);
      toast.success(isAr ? 'تم الحفظ بنجاح' : 'Saved successfully');
      setInitialData({ ...initialData, ...data });
    } catch (error) {
      toast.error(isAr ? 'حدث خطأ' : 'An error occurred');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-[#0F3D36]">
          {isAr ? 'القسم الرئيسي (Hero)' : 'Hero Section'}
        </h2>
        <button
          type="submit"
          disabled={isLoading}
          className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl hover:bg-[#0F3D36]/90 transition-colors disabled:opacity-50"
        >
          {isLoading ? (isAr ? 'جاري الحفظ...' : 'Saving...') : (isAr ? 'حفظ التغييرات' : 'Save Changes')}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'العنوان الرئيسي (عربي)' : 'Main Title (AR)'}
            </label>
            <input
              type="text"
              {...register('heroTitleAr')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroTitleAr && <p className="text-red-500 text-sm mt-1">{errors.heroTitleAr.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'العنوان الفرعي (عربي)' : 'Subtitle (AR)'}
            </label>
            <input
              type="text"
              {...register('heroSubtitleAr')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroSubtitleAr && <p className="text-red-500 text-sm mt-1">{errors.heroSubtitleAr.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'عنوان مسار التصفح (عربي)' : 'Breadcrumb (AR)'}
            </label>
            <input
              type="text"
              {...register('heroBreadcrumbAr')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroBreadcrumbAr && <p className="text-red-500 text-sm mt-1">{errors.heroBreadcrumbAr.message}</p>}
          </div>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'العنوان الرئيسي (إنجليزي)' : 'Main Title (EN)'}
            </label>
            <input
              type="text"
              dir="ltr"
              {...register('heroTitleEn')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroTitleEn && <p className="text-red-500 text-sm mt-1">{errors.heroTitleEn.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'العنوان الفرعي (إنجليزي)' : 'Subtitle (EN)'}
            </label>
            <input
              type="text"
              dir="ltr"
              {...register('heroSubtitleEn')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroSubtitleEn && <p className="text-red-500 text-sm mt-1">{errors.heroSubtitleEn.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isAr ? 'عنوان مسار التصفح (إنجليزي)' : 'Breadcrumb (EN)'}
            </label>
            <input
              type="text"
              dir="ltr"
              {...register('heroBreadcrumbEn')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#0F3D36] focus:border-[#0F3D36]"
            />
            {errors.heroBreadcrumbEn && <p className="text-red-500 text-sm mt-1">{errors.heroBreadcrumbEn.message}</p>}
          </div>
        </div>
      </div>

      <div className="max-w-md">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {isAr ? 'صورة الخلفية' : 'Background Image'}
        </label>
        <ImageUploader
          value={watch('heroBgImage')}
          onChange={(url) => setValue('heroBgImage', url, { shouldValidate: true })}
          folder="about"
        />
        {errors.heroBgImage && <p className="text-red-500 text-sm mt-1">{errors.heroBgImage.message}</p>}
      </div>
    </form>
  );
}


