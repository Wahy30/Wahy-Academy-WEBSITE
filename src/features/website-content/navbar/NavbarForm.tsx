import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getNavbar, updateNavbar } from '../services';

import { Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';

const mockUser = { id: 'admin1', name: 'Admin User' };



const navbarSchema = z.object({
  academyName: z.string().optional(),
  academyNameAr: z.string().min(1, 'اسم الأكاديمية بالعربية مطلوب'),
  academyNameEn: z.string().min(1, 'Academy name in English is required'),
  logo: z.string().optional(),
  showLanguageSwitcher: z.boolean(),
  showRegisterButton: z.boolean(),
  registerButtonLink: z.string().optional(),
});

type NavbarFormValues = z.infer<typeof navbarSchema>;

export const NavbarForm: React.FC = () => {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [originalData, setOriginalData] = useState<any>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<NavbarFormValues>({
    resolver: zodResolver(navbarSchema)
  });

  const logoValue = watch('logo');

  useEffect(() => {
    const loadData = async () => {
      const data = await getNavbar();
      if (data) {

        setOriginalData(data);
        reset(data);
      }
      setLoading(false);
    };
    loadData();
  }, [reset]);

  const onSubmit = async (data: NavbarFormValues) => {
    // Keep academyName in sync with Arabic name for backward compat
    const payload = { ...data, academyName: data.academyNameAr || data.academyName };
    await updateNavbar(payload, mockUser, originalData);
    setOriginalData({ ...originalData, ...payload });
    alert('Navbar configuration saved successfully!');;
  };

  if (loading) return <div>{t('common.loading')}</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">{t('dashboard.content.tabs.navbar', 'Navbar Configuration')}</h2>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
        >
          <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <form className="space-y-6">
        <div className="grid grid-cols-2 gap-6 border-b pb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">اسم الأكاديمية (عربي)</label>
            <input {...register('academyNameAr')} placeholder="مثال: وحي أكاديمي" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" dir="rtl" />
            {errors.academyNameAr && <p className="text-red-500 text-xs mt-1">{errors.academyNameAr.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Academy Name (English)</label>
            <input {...register('academyNameEn')} placeholder="e.g. Wahy Academy" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" dir="ltr" />
            {errors.academyNameEn && <p className="text-red-500 text-xs mt-1">{errors.academyNameEn.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Logo Image</label>
            <ImageUploader 
              value={logoValue}
              onChange={(url) => setValue('logo', url, { shouldValidate: true })}
              folder="website/navbar"
              className="max-w-xs"
            />
          </div>

          <div className="col-span-2 grid grid-cols-2 gap-6">
            <div className="flex items-center">
              <input type="checkbox" {...register('showLanguageSwitcher')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
              <label className="ml-2 block text-sm text-gray-900">Show Language Switcher</label>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center">
                <input type="checkbox" {...register('showRegisterButton')} className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded" />
                <label className="ml-2 block text-sm text-gray-900">Show Register Button</label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Register Button Link</label>
                <input {...register('registerButtonLink')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
            </div>
          </div>
        </div>


      </form>
    </div>
  );
};
