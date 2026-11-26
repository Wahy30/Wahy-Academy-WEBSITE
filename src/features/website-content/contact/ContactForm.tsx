import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getContactInfo, updateContactInfo } from '../services';

import { Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const mockUser = { id: 'admin1', name: 'Admin User' };

const contactSchema = z.object({
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  addressAr: z.string().optional(),
  addressEn: z.string().optional(),
  facebook: z.string().optional(),
  instagram: z.string().optional(),
  youtube: z.string().optional(),
  telegram: z.string().optional(),
  linkedin: z.string().optional(),
  tiktok: z.string().optional(),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const ContactForm: React.FC = () => {
  const { t } = useTranslation();

  const [loading, setLoading] = useState(true);
  const [originalData, setOriginalData] = useState<any>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  useEffect(() => {
    const loadData = async () => {
      const data = await getContactInfo();
      if (data) {

        setOriginalData(data);
        reset(data);
      }
      setLoading(false);
    };
    loadData();
  }, [reset]);

  const onSubmit = async (data: ContactFormValues) => {
    await updateContactInfo(data, mockUser, originalData);
    setOriginalData({ ...originalData, ...data });
    alert('Contact Info saved successfully!');
  };

  if (loading) return <div>{t('common.loading')}</div>;

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">{t('dashboard.content.tabs.contactInfo', 'Contact Info')}</h2>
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
          <div className="col-span-2 border-b pb-4">
            <h3 className="font-medium text-lg mb-4">Contact Details</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <input type="email" {...register('email')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Phone</label>
                <input {...register('phone')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">WhatsApp</label>
                <input {...register('whatsapp')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Address (Ar)</label>
                <textarea {...register('addressAr')} rows={2} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Address (En)</label>
                <textarea {...register('addressEn')} rows={2} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
            </div>
          </div>

          <div className="col-span-2">
            <h3 className="font-medium text-lg mb-4">Social Media Links</h3>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Facebook URL</label>
                <input {...register('facebook')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Instagram URL</label>
                <input {...register('instagram')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">YouTube URL</label>
                <input {...register('youtube')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Telegram URL</label>
                <input {...register('telegram')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">LinkedIn URL</label>
                <input {...register('linkedin')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">TikTok URL</label>
                <input {...register('tiktok')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
