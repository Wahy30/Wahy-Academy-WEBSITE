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
  storyLabelAr: z.string().min(1, 'مطلوب'),
  storyLabelEn: z.string().min(1, 'Required'),
  storyTitleAr: z.string().min(1, 'مطلوب'),
  storyTitleEn: z.string().min(1, 'Required'),
  storyDescAr: z.string().min(1, 'مطلوب'),
  storyDescEn: z.string().min(1, 'Required'),
  storyImage: z.string().optional(),
  storyBadgeTitleAr: z.string().optional(),
  storyBadgeTitleEn: z.string().optional(),
  storyBadgeDescAr: z.string().optional(),
  storyBadgeDescEn: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}

export default function StoryCMS() {
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';
  const [isLoading, setIsLoading] = useState(false);
  const [initialData, setInitialData] = useState<any>(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    getAboutPageSettings().then((data) => {
      if (data) {
        setInitialData(data);
        reset({
          storyLabelAr: data.storyLabelAr || '',
          storyLabelEn: data.storyLabelEn || '',
          storyTitleAr: data.storyTitleAr || '',
          storyTitleEn: data.storyTitleEn || '',
          storyDescAr: data.storyDescAr || '',
          storyDescEn: data.storyDescEn || '',
          storyImage: data.storyImage || '',
          storyBadgeTitleAr: data.storyBadgeTitleAr || '',
          storyBadgeTitleEn: data.storyBadgeTitleEn || '',
          storyBadgeDescAr: data.storyBadgeDescAr || '',
          storyBadgeDescEn: data.storyBadgeDescEn || '',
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
    } catch {
      toast.error(isAr ? 'حدث خطأ' : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const inputCls = 'w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0F3D36] focus:border-transparent outline-none';
  const textareaCls = inputCls + ' min-h-[100px] resize-y';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'قسم القصة' : 'Story Section'}</h2>
        <button type="submit" disabled={isLoading} className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl hover:bg-[#0F3D36]/90 disabled:opacity-50">
          {isLoading ? '...' : isAr ? 'حفظ' : 'Save'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Field label={isAr ? 'التسمية (عربي)' : 'Label (AR)'} error={errors.storyLabelAr?.message}>
            <input {...register('storyLabelAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'العنوان الرئيسي (عربي)' : 'Main Title (AR)'} error={errors.storyTitleAr?.message}>
            <input {...register('storyTitleAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'الوصف (عربي)' : 'Description (AR)'} error={errors.storyDescAr?.message}>
            <textarea {...register('storyDescAr')} className={textareaCls} />
          </Field>
          <Field label={isAr ? 'عنوان الشارة (عربي)' : 'Badge Title (AR)'}>
            <input {...register('storyBadgeTitleAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'وصف الشارة (عربي)' : 'Badge Desc (AR)'}>
            <input {...register('storyBadgeDescAr')} className={inputCls} />
          </Field>
        </div>
        <div className="space-y-4">
          <Field label={isAr ? 'التسمية (إنجليزي)' : 'Label (EN)'} error={errors.storyLabelEn?.message}>
            <input {...register('storyLabelEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'العنوان الرئيسي (إنجليزي)' : 'Main Title (EN)'} error={errors.storyTitleEn?.message}>
            <input {...register('storyTitleEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'الوصف (إنجليزي)' : 'Description (EN)'} error={errors.storyDescEn?.message}>
            <textarea {...register('storyDescEn')} dir="ltr" className={textareaCls} />
          </Field>
          <Field label={isAr ? 'عنوان الشارة (إنجليزي)' : 'Badge Title (EN)'}>
            <input {...register('storyBadgeTitleEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'وصف الشارة (إنجليزي)' : 'Badge Desc (EN)'}>
            <input {...register('storyBadgeDescEn')} dir="ltr" className={inputCls} />
          </Field>
        </div>
      </div>

      <div className="max-w-md">
        <label className="block text-sm font-medium text-gray-700 mb-2">{isAr ? 'صورة القصة' : 'Story Image'}</label>
        <ImageUploader value={watch('storyImage')} onChange={(url) => setValue('storyImage', url)} folder="about" />
      </div>
    </form>
  );
}


