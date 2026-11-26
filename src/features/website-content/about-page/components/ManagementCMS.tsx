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
  mgmtTitleAr: z.string().min(1, 'مطلوب'),
  mgmtTitleEn: z.string().min(1, 'Required'),
  mgmtQuoteAr: z.string().min(1, 'مطلوب'),
  mgmtQuoteEn: z.string().min(1, 'Required'),
  mgmtSignatureAr: z.string().min(1, 'مطلوب'),
  mgmtSignatureEn: z.string().min(1, 'Required'),
  mgmtImage: z.string().optional(),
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

export default function ManagementCMS() {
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
          mgmtTitleAr: data.mgmtTitleAr || '',
          mgmtTitleEn: data.mgmtTitleEn || '',
          mgmtQuoteAr: data.mgmtQuoteAr || '',
          mgmtQuoteEn: data.mgmtQuoteEn || '',
          mgmtSignatureAr: data.mgmtSignatureAr || '',
          mgmtSignatureEn: data.mgmtSignatureEn || '',
          mgmtImage: data.mgmtImage || '',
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
  const textareaCls = inputCls + ' min-h-[120px] resize-y';

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'كلمة الإدارة' : 'Management Message'}</h2>
        <button type="submit" disabled={isLoading} className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl hover:bg-[#0F3D36]/90 disabled:opacity-50">
          {isLoading ? '...' : isAr ? 'حفظ' : 'Save'}
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Field label={isAr ? 'العنوان (عربي)' : 'Title (AR)'} error={errors.mgmtTitleAr?.message}>
            <input {...register('mgmtTitleAr')} className={inputCls} />
          </Field>
          <Field label={isAr ? 'الاقتباس (عربي)' : 'Quote (AR)'} error={errors.mgmtQuoteAr?.message}>
            <textarea {...register('mgmtQuoteAr')} className={textareaCls} />
          </Field>
          <Field label={isAr ? 'التوقيع (عربي)' : 'Signature (AR)'} error={errors.mgmtSignatureAr?.message}>
            <input {...register('mgmtSignatureAr')} className={inputCls} />
          </Field>
        </div>
        <div className="space-y-4">
          <Field label={isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'} error={errors.mgmtTitleEn?.message}>
            <input {...register('mgmtTitleEn')} dir="ltr" className={inputCls} />
          </Field>
          <Field label={isAr ? 'الاقتباس (إنجليزي)' : 'Quote (EN)'} error={errors.mgmtQuoteEn?.message}>
            <textarea {...register('mgmtQuoteEn')} dir="ltr" className={textareaCls} />
          </Field>
          <Field label={isAr ? 'التوقيع (إنجليزي)' : 'Signature (EN)'} error={errors.mgmtSignatureEn?.message}>
            <input {...register('mgmtSignatureEn')} dir="ltr" className={inputCls} />
          </Field>
        </div>
      </div>

      <div className="max-w-md">
        <label className="block text-sm font-medium text-gray-700 mb-2">{isAr ? 'صورة المدير' : 'Manager Photo'}</label>
        <ImageUploader value={watch('mgmtImage')} onChange={(url) => setValue('mgmtImage', url)} folder="about" />
      </div>
    </form>
  );
}


