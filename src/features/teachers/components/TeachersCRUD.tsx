import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getTeachers, addTeacher, updateTeacher, deleteTeacher } from '../services';
import type { Teacher } from '../types';
import { Plus, Edit2, Trash2, GripVertical, X, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ImageUploader } from '@/shared/components/upload/ImageUploader';

const mockUser = { id: 'admin1', name: 'Admin User' };

const teacherSchema = z.object({
  nameAr: z.string().min(1, 'Arabic name is required'),
  nameEn: z.string().min(1, 'English name is required'),
  titleAr: z.string().min(1, 'Arabic title is required'),
  titleEn: z.string().min(1, 'English title is required'),
  shortBioAr: z.string().min(1, 'Arabic short bio is required'),
  shortBioEn: z.string().min(1, 'English short bio is required'),
  fullBioAr: z.string().optional(),
  fullBioEn: z.string().optional(),
  image: z.string().min(1, 'Image is required'),
  facebook: z.string().optional(),
  twitter: z.string().optional(),
  linkedin: z.string().optional(),
  whatsapp: z.string().optional(),
  isFeatured: z.boolean(),
  order: z.number().int(),
});

type TeacherFormValues = z.infer<typeof teacherSchema>;

export const TeachersCRUD: React.FC = () => {
  const { t } = useTranslation();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      nameAr: '',
      nameEn: '',
      titleAr: '',
      titleEn: '',
      shortBioAr: '',
      shortBioEn: '',
      fullBioAr: '',
      fullBioEn: '',
      image: '',
      facebook: '',
      twitter: '',
      linkedin: '',
      whatsapp: '',
      isFeatured: false,
      order: 0,
    }
  });

  const imageValue = watch('image');

  const loadTeachers = async () => {
    setLoading(true);
    const data = await getTeachers();
    setTeachers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTeachers();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    reset({
      nameAr: '',
      nameEn: '',
      titleAr: '',
      titleEn: '',
      shortBioAr: '',
      shortBioEn: '',
      fullBioAr: '',
      fullBioEn: '',
      image: '',
      facebook: '',
      twitter: '',
      linkedin: '',
      whatsapp: '',
      isFeatured: false,
      order: teachers.length > 0 ? Math.max(...teachers.map(t => t.order || 0)) + 1 : 1,
    });
    setIsFormModalOpen(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditingId(teacher.id);
    reset({
      nameAr: teacher.nameAr,
      nameEn: teacher.nameEn,
      titleAr: teacher.titleAr,
      titleEn: teacher.titleEn,
      shortBioAr: teacher.shortBioAr,
      shortBioEn: teacher.shortBioEn,
      fullBioAr: teacher.fullBioAr || '',
      fullBioEn: teacher.fullBioEn || '',
      image: teacher.image,
      facebook: teacher.facebook || '',
      twitter: teacher.twitter || '',
      linkedin: teacher.linkedin || '',
      whatsapp: teacher.whatsapp || '',
      isFeatured: teacher.isFeatured,
      order: teacher.order,
    });
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingId(null);
    reset();
  };

  const onSubmit = async (data: TeacherFormValues) => {
    if (editingId) {
      const prevData = teachers.find(c => c.id === editingId);
      await updateTeacher(editingId, data, mockUser, prevData);
    } else {
      await addTeacher(data, mockUser);
    }
    closeFormModal();
    loadTeachers();
  };

  const confirmDelete = async () => {
    if (!deletingTeacher) return;
    await deleteTeacher(deletingTeacher.id, mockUser, deletingTeacher);
    setDeletingTeacher(null);
    loadTeachers();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header with Add Button */}
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Teachers List</h2>
          <p className="text-sm text-gray-500 mt-1">Manage teacher profiles, feature status, and social media links</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={18} /> Add Teacher
        </button>
      </div>

      {/* Teachers Table */}
      {loading ? (
        <div className="text-center py-12 text-gray-500">{t('common.loading', 'Loading...')}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Short Bio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Featured</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {teachers.map((teacher) => (
                <tr key={teacher.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <GripVertical size={16} className="text-gray-400" />
                      <span>{teacher.order}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img className="h-11 w-11 rounded-full object-cover border border-gray-200" src={teacher.image} alt={teacher.nameAr} />
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{teacher.nameAr}</div>
                        <div className="text-xs text-gray-500">{teacher.titleAr}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-xs">
                    <p className="text-xs text-gray-600 truncate">{teacher.shortBioAr}</p>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${teacher.isFeatured ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                      {teacher.isFeatured ? 'Featured' : 'Standard'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEditModal(teacher)}
                        className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => setDeletingTeacher(teacher)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {teachers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-sm text-gray-500">
                    No teachers found. Click "Add Teacher" above to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Form Modal */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">
                {editingId ? 'Edit Teacher Profile' : 'Add New Teacher'}
              </h3>
              <button
                onClick={closeFormModal}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teacher Photo</label>
                <ImageUploader
                  value={imageValue}
                  onChange={(url) => setValue('image', url, { shouldValidate: true })}
                  folder="teachers"
                  className="max-w-xs"
                />
                {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Arabic Name *</label>
                  <input
                    {...register('nameAr')}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.nameAr && <p className="text-red-500 text-xs mt-1">{errors.nameAr.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">English Name *</label>
                  <input
                    {...register('nameEn')}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.nameEn && <p className="text-red-500 text-xs mt-1">{errors.nameEn.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Arabic Title / Position *</label>
                  <input
                    {...register('titleAr')}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">English Title / Position *</label>
                  <input
                    {...register('titleEn')}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Arabic Short Bio *</label>
                  <textarea
                    {...register('shortBioAr')}
                    rows={3}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.shortBioAr && <p className="text-red-500 text-xs mt-1">{errors.shortBioAr.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">English Short Bio *</label>
                  <textarea
                    {...register('shortBioEn')}
                    rows={3}
                    className="mt-1 block w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 text-sm p-2.5 border bg-white"
                  />
                  {errors.shortBioEn && <p className="text-red-500 text-xs mt-1">{errors.shortBioEn.message}</p>}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-sm text-gray-900 mb-3">Social Media Links</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Facebook URL</label>
                    <input
                      {...register('facebook')}
                      placeholder="https://facebook.com/..."
                      className="mt-1 block w-full rounded-lg border-gray-300 text-sm p-2.5 border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700">Twitter / X URL</label>
                    <input
                      {...register('twitter')}
                      placeholder="https://x.com/..."
                      className="mt-1 block w-full rounded-lg border-gray-300 text-sm p-2.5 border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700">LinkedIn URL</label>
                    <input
                      {...register('linkedin')}
                      placeholder="https://linkedin.com/in/..."
                      className="mt-1 block w-full rounded-lg border-gray-300 text-sm p-2.5 border bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700">WhatsApp Number or Link</label>
                    <input
                      {...register('whatsapp')}
                      placeholder="+20123456789"
                      className="mt-1 block w-full rounded-lg border-gray-300 text-sm p-2.5 border bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Display Order</label>
                  <input
                    type="number"
                    {...register('order', { valueAsNumber: true })}
                    className="mt-1 block w-full rounded-lg border-gray-300 text-sm p-2.5 border bg-white"
                  />
                  {errors.order && <p className="text-red-500 text-xs mt-1">{errors.order.message}</p>}
                </div>
                <div className="flex items-center pt-5">
                  <input
                    type="checkbox"
                    id="isFeatured"
                    {...register('isFeatured')}
                    className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isFeatured" className="ml-2 block text-sm font-medium text-gray-900">
                    Feature on Home Page Carousel
                  </label>
                </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="border-t pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeFormModal}
                  className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-colors"
                >
                  {editingId ? <><Edit2 size={16} /> Save Changes</> : <><Plus size={16} /> Add Teacher</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingTeacher && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Teacher</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete <strong className="text-gray-900">{deletingTeacher.nameAr}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeletingTeacher(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
