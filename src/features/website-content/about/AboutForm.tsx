import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getAbout, updateAbout } from '../services';

import { Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';

const mockUser = { id: 'admin1', name: 'Admin User' };

const aboutSchema = z.object({
  subtitleAr: z.string().optional(),
  subtitleEn: z.string().optional(),
  titleAr: z.string().min(1, 'Required'),
  titleEn: z.string().min(1, 'Required'),
  descriptionAr: z.string().min(1, 'Required'),
  descriptionEn: z.string().min(1, 'Required'),
  image: z.string().optional(),
  visionAr: z.string().min(1, 'Required'),
  visionEn: z.string().min(1, 'Required'),
  missionAr: z.string().min(1, 'Required'),
  missionEn: z.string().min(1, 'Required'),
  buttonTextAr: z.string().optional(),
  buttonTextEn: z.string().optional(),
  buttonLink: z.string().optional(),
});

type AboutFormValues = z.infer<typeof aboutSchema>;

export const AboutForm: React.FC = () => {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [originalData, setOriginalData] = useState<any>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<AboutFormValues>({
    resolver: zodResolver(aboutSchema),
    defaultValues: {
      subtitleAr: 'من نحن',
      subtitleEn: 'About Us',
    },
  });

  const imageValue = watch('image');

  useEffect(() => {
    const loadData = async () => {
      const data = await getAbout();
      if (data) {
        setOriginalData(data);
        reset({
          ...data,
          subtitleAr: data.subtitleAr || 'من نحن',
          subtitleEn: data.subtitleEn || 'About Us',
        });
      }
      setLoading(false);
    };
    loadData();
  }, [reset]);

  const onSubmit = async (data: AboutFormValues) => {
    await updateAbout(data, mockUser, originalData);
    setOriginalData({ ...originalData, ...data });
    alert('About section saved successfully!');
  };

  if (loading) return <div>{t('common.loading')}</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">{t('dashboard.content.tabs.about', 'About Us')}</h2>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
        >
          <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <form className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Subtitle Badge (Ar) — شارة القسم (عربي)</label>
            <input {...register('subtitleAr')} dir="rtl" placeholder="من نحن" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Subtitle Badge (En) — شارة القسم (إنجليزي)</label>
            <input {...register('subtitleEn')} placeholder="About Us" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Title (Ar)</label>
            <input {...register('titleAr')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            {errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Title (En)</label>
            <input {...register('titleEn')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            {errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}
          </div>

          <div className="col-span-2 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Description (Ar)</label>
              <textarea {...register('descriptionAr')} rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description (En)</label>
              <textarea {...register('descriptionEn')} rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
          </div>
          
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Section Image</label>
            <ImageUploader 
              value={imageValue}
              onChange={(url) => setValue('image', url, { shouldValidate: true })}
              folder="website/about"
              className="max-w-sm"
            />
          </div>

          <div className="col-span-2 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Vision (Ar)</label>
              <textarea {...register('visionAr')} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Vision (En)</label>
              <textarea {...register('visionEn')} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
          </div>

          <div className="col-span-2 grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Mission (Ar)</label>
              <textarea {...register('missionAr')} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Mission (En)</label>
              <textarea {...register('missionEn')} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
            </div>
          </div>

          <div className="col-span-2 border-t pt-4 mt-4">
            <h3 className="font-medium mb-4">Button</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Text (Ar)</label>
                <input {...register('buttonTextAr')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Text (En)</label>
                <input {...register('buttonTextEn')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Link</label>
                <input {...register('buttonLink')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
