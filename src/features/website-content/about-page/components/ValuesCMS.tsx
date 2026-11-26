import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, GripVertical } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { aboutValuesService } from '@/features/website-content/about.service';
import type { AboutValueItem } from '@/features/website-content/about.types';
import LucideIconPicker from '@/shared/components/icons/LucideIconPicker';
import DynamicLucideIcon from '@/shared/components/icons/DynamicLucideIcon';

const schema = z.object({
  icon: z.string().min(1, 'مطلوب'),
  titleAr: z.string().min(1, 'مطلوب'),
  titleEn: z.string().min(1, 'Required'),
  descriptionAr: z.string().min(1, 'مطلوب'),
  descriptionEn: z.string().min(1, 'Required'),
});

type FormData = z.infer<typeof schema>;

const inputCls = 'w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0F3D36] focus:border-transparent outline-none text-sm bg-white';

export default function ValuesCMS() {
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';
  const [items, setItems] = useState<AboutValueItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      icon: 'BookOpen',
    },
  });

  const iconValue = watch('icon');

  const fetchItems = async () => {
    const data = await aboutValuesService.getAll();
    setItems(data);
  };

  useEffect(() => { fetchItems(); }, []);

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const payload = { ...data, order: editingId ? (items.find(i => i.id === editingId)?.order ?? items.length) : items.length, isActive: true };
      if (editingId) {
        await aboutValuesService.update(editingId, payload, { id: user.uid, name: user.displayName ?? user.email ?? user.uid });
        toast.success(isAr ? 'تم التعديل' : 'Updated');
      } else {
        await aboutValuesService.add(payload, { id: user.uid, name: user.displayName ?? user.email ?? user.uid });
        toast.success(isAr ? 'تم الإضافة' : 'Added');
      }
      reset();
      setShowForm(false);
      setEditingId(null);
      fetchItems();
    } catch {
      toast.error(isAr ? 'حدث خطأ' : 'Error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (item: AboutValueItem) => {
    setEditingId(item.id);
    setShowForm(true);
    reset({ icon: item.icon, titleAr: item.titleAr, titleEn: item.titleEn, descriptionAr: item.descriptionAr, descriptionEn: item.descriptionEn });
  };

  const handleDelete = async (item: AboutValueItem) => {
    if (!user || !confirm(isAr ? 'هل أنت متأكد من الحذف؟' : 'Are you sure?')) return;
    await aboutValuesService.remove(item.id, { id: user.uid, name: user.displayName ?? user.email ?? user.uid }, item);
    toast.success(isAr ? 'تم الحذف' : 'Deleted');
    fetchItems();
  };

  const handleToggle = async (item: AboutValueItem) => {
    if (!user) return;
    await aboutValuesService.update(item.id, { isActive: !item.isActive }, { id: user.uid, name: user.displayName ?? user.email ?? user.uid }, item);
    fetchItems();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#0F3D36]">{isAr ? 'الرؤية / الرسالة / القيم' : 'Vision / Mission / Values'}</h2>
        <button onClick={() => { setShowForm(true); setEditingId(null); reset({ icon: 'BookOpen', titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '' }); }} className="flex items-center gap-2 bg-[#0F3D36] text-white px-4 py-2 rounded-xl hover:bg-[#0F3D36]/90 text-sm font-semibold">
          <Plus size={16} />
          {isAr ? 'إضافة بطاقة' : 'Add Card'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-[#F8F6F3] p-6 rounded-2xl border border-[#E5E7EB] space-y-4 shadow-sm">
          <h3 className="font-bold text-[#0F3D36]">{editingId ? (isAr ? 'تعديل البطاقة' : 'Edit Card') : (isAr ? 'بطاقة جديدة' : 'New Card')}</h3>

          {/* Lucide Icon Picker */}
          <LucideIconPicker
            value={iconValue}
            onChange={(val) => setValue('icon', val, { shouldValidate: true })}
            label={isAr ? 'اختر أيقونة البطاقة (Lucide Icon)' : 'Select Card Icon (Lucide)'}
            error={errors.icon?.message}
          />

          <div className="grid md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'العنوان (عربي)' : 'Title (AR)'}</label>
              <input {...register('titleAr')} className={inputCls} />
              {errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label>
              <input {...register('titleEn')} dir="ltr" className={inputCls} />
              {errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'الوصف (عربي)' : 'Description (AR)'}</label>
              <textarea {...register('descriptionAr')} className={inputCls + ' min-h-[80px] resize-y'} />
              {errors.descriptionAr && <p className="text-red-500 text-xs mt-1">{errors.descriptionAr.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'الوصف (إنجليزي)' : 'Description (EN)'}</label>
              <textarea {...register('descriptionEn')} dir="ltr" className={inputCls + ' min-h-[80px] resize-y'} />
              {errors.descriptionEn && <p className="text-red-500 text-xs mt-1">{errors.descriptionEn.message}</p>}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isLoading} className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-[#185047] transition-colors shadow">
              {isLoading ? '...' : isAr ? 'حفظ' : 'Save'}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); reset(); }} className="border border-gray-300 px-6 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-50 font-medium">
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.length === 0 && <p className="text-center text-gray-400 py-8">{isAr ? 'لا توجد بطاقات بعد' : 'No cards yet'}</p>}
        {items.map((item) => (
          <div key={item.id} className={`flex items-center gap-4 bg-white p-4 rounded-2xl border transition-all ${item.isActive ? 'border-[#E5E7EB] hover:shadow-sm' : 'border-dashed border-gray-300 opacity-60'}`}>
            <GripVertical size={16} className="text-gray-300 cursor-grab" />
            <div className="w-11 h-11 rounded-xl bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center flex-shrink-0">
              <DynamicLucideIcon name={item.icon} size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#1F2937] text-sm">{isAr ? item.titleAr : item.titleEn}</p>
              <p className="text-gray-400 text-xs truncate">{isAr ? item.descriptionAr : item.descriptionEn}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => handleToggle(item)} className="text-gray-400 hover:text-[#0F3D36]">
                {item.isActive ? <ToggleRight size={22} className="text-[#0F3D36]" /> : <ToggleLeft size={22} />}
              </button>
              <button onClick={() => handleEdit(item)} className="p-2 text-gray-400 hover:text-[#0F3D36] hover:bg-gray-50 rounded-xl">
                <Pencil size={15} />
              </button>
              <button onClick={() => handleDelete(item)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}



