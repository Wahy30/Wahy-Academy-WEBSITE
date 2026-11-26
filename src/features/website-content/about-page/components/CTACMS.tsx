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
  ctaTitleAr: z.string().min(1, 'مطلوب'),
  ctaTitleEn: z.string().min(1, 'Required'),
  ctaDescAr: z.string().min(1, 'مطلوب'),
  ctaDescEn: z.string().min(1, 'Required'),
  ctaBtnTextAr: z.string().min(1, 'مطلوب'),
  ctaBtnTextEn: z.string().min(1, 'Required'),
  ctaBtnUrl: z.string().min(1, 'مطلوب'),
  ctaBgImage: z.string().optional(),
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

export default function CTACMS() {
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
          ctaTitleAr: data.ctaTitleAr || '',
          ctaTitleEn: data.ctaTitleEn || '',
          ctaDescAr: data.ctaDescAr || '',
          ctaDescEn: data.ctaDescEn || '',
          ctaBtnTextAr: data.ctaBtnTextAr || '',
          ctaBtnTextEn: data.ctaBtnTextEn || '',
          ctaBtnUrl: data.ctaBtnUrl || '',
          ctaBgImage: data.ctaBgImage || '',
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

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'قسم الدعوة (CTA)' : 'CTA Section'}</h2>
        <button type="submit" disabled={isLoading} className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl hover:bg-[#0F3D36]/90 disabled:opacity-50">
          {isLoading ? '...' : isAr ? 'حفظ' : 'Save'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Field label={isAr ? 'العنوان (عربي)' : 'Title (AR)'} error={errors.ctaTitleAr?.message}>
            <input {...register('ctaTitleAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'الوصف (عربي)' : 'Description (AR)'} error={errors.ctaDescAr?.message}>
            <input {...register('ctaDescAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'نص الزر (عربي)' : 'Button Text (AR)'} error={errors.ctaBtnTextAr?.message}>
            <input {...register('ctaBtnTextAr')} className={inputCls} />
          </Field>
        </div>
        <div className="space-y-4">
          <Field label={isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'} error={errors.ctaTitleEn?.message}>
            <input {...register('ctaTitleEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'الوصف (إنجليزي)' : 'Description (EN)'} error={errors.ctaDescEn?.message}>
            <input {...register('ctaDescEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'نص الزر (إنجليزي)' : 'Button Text (EN)'} error={errors.ctaBtnTextEn?.message}>
            <input {...register('ctaBtnTextEn')} dir="ltr" className={inputCls} />
          </Field>
        </div>
      </div>

      <Field label={isAr ? 'رابط الزر' : 'Button URL'} error={errors.ctaBtnUrl?.message}>
        <input {...register('ctaBtnUrl')} dir="ltr" placeholder="/contact" className={inputCls} />
      </Field>

      <div className="max-w-md">
        <label className="block text-sm font-medium text-gray-700 mb-2">{isAr ? 'صورة الخلفية (اختياري)' : 'Background Image (optional)'}</label>
        <ImageUploader value={watch('ctaBgImage')} onChange={(url) => setValue('ctaBgImage', url)} folder="about" />
      </div>
    </form>
  );
}


