import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  getFeatures, 
  addFeature, 
  updateFeature, 
  deleteFeature 
} from '../services';
import type { FeatureContent } from '../types';
import { Plus, Edit2, Trash2, GripVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const mockUser = { id: 'admin1', name: 'Admin User' };

const featureSchema = z.object({
  titleAr: z.string().min(1, 'Arabic title is required'),
  titleEn: z.string().min(1, 'English title is required'),
  subtitleAr: z.string().min(1, 'Arabic subtitle is required'),
  subtitleEn: z.string().min(1, 'English subtitle is required'),
  icon: z.string().min(1, 'Icon string is required'),
  order: z.number().int(),
});

type FeatureFormValues = z.infer<typeof featureSchema>;

export const FeaturesCRUD: React.FC = () => {
  const { t } = useTranslation();
  const [features, setFeatures] = useState<FeatureContent[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FeatureFormValues>({
    resolver: zodResolver(featureSchema),
    defaultValues: {
      titleAr: '',
      titleEn: '',
      subtitleAr: '',
      subtitleEn: '',
      icon: '',
      order: 0,
    }
  });

  const loadFeatures = async () => {
    setLoading(true);
    const data = await getFeatures();
    setFeatures(data);
    setLoading(false);
  };

  useEffect(() => {
    loadFeatures();
  }, []);

  const onSubmit = async (data: FeatureFormValues) => {
    if (editingId) {
      const prevData = features.find(f => f.id === editingId);
      await updateFeature(editingId, data, mockUser, prevData);
    } else {
      await addFeature(data, mockUser);
    }
    reset();
    setEditingId(null);
    loadFeatures();
  };

  const handleEdit = (feature: FeatureContent) => {
    setEditingId(feature.id);
    reset({
      titleAr: feature.titleAr,
      titleEn: feature.titleEn,
      subtitleAr: feature.subtitleAr,
      subtitleEn: feature.subtitleEn,
      icon: feature.icon,
      order: feature.order,
    });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this feature?')) {
      const prevData = features.find(f => f.id === id);
      await deleteFeature(id, mockUser, prevData);
      loadFeatures();
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-sm">
      <h2 className="text-2xl font-semibold mb-6">{t('dashboard.content.tabs.features', 'Features')}</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="mb-8 grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md">
        <div>
          <label className="block text-sm font-medium text-gray-700">Arabic Title</label>
          <input {...register('titleAr')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">English Title</label>
          <input {...register('titleEn')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">Arabic Subtitle</label>
          <input {...register('subtitleAr')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.subtitleAr && <p className="text-red-500 text-xs mt-1">{errors.subtitleAr.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">English Subtitle</label>
          <input {...register('subtitleEn')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.subtitleEn && <p className="text-red-500 text-xs mt-1">{errors.subtitleEn.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Icon Identifier (Lucide)</label>
          <input {...register('icon')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.icon && <p className="text-red-500 text-xs mt-1">{errors.icon.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Order</label>
          <input type="number" {...register('order', { valueAsNumber: true })} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 p-2 border" />
          {errors.order && <p className="text-red-500 text-xs mt-1">{errors.order.message}</p>}
        </div>
        
        <div className="md:col-span-2 flex justify-end gap-2 mt-4">
          {editingId && (
            <button 
              type="button" 
              onClick={() => { setEditingId(null); reset(); }}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          <button 
            type="submit"
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 flex items-center gap-2"
          >
            {editingId ? <><Edit2 size={16} /> Update</> : <><Plus size={16} /> Add Feature</>}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="text-center py-4">{t('common.loading')}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Icon</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title (Ar/En)</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {features.map((feature) => (
                <tr key={feature.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center gap-2">
                    <GripVertical size={16} className="text-gray-400 cursor-move" />
                    {feature.order}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{feature.icon}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div className="font-semibold">{feature.titleAr}</div>
                    <div className="text-gray-500 text-xs">{feature.titleEn}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button onClick={() => handleEdit(feature)} className="text-indigo-600 hover:text-indigo-900 mr-4">
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDelete(feature.id)} className="text-red-600 hover:text-red-900">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {features.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-4 text-center text-sm text-gray-500">
                    {t('common.empty', 'No data available')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
