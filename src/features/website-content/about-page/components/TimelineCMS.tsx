import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-hot-toast';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, GripVertical, Type, Save } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';
import { aboutTimelineService, getAboutPageSettings, upsertAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutTimelineItem } from '@/features/website-content/about.types';
import LucideIconPicker from '@/shared/components/icons/LucideIconPicker';
import DynamicLucideIcon from '@/shared/components/icons/DynamicLucideIcon';

const schema = z.object({
  year: z.string().min(1, 'مطلوب'),
  icon: z.string().min(1, 'مطلوب'),
  titleAr: z.string().min(1, 'مطلوب'),
  titleEn: z.string().min(1, 'Required'),
  descriptionAr: z.string().min(1, 'مطلوب'),
  descriptionEn: z.string().min(1, 'Required'),
});

type FormData = z.infer<typeof schema>;
const inputCls = 'w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0F3D36] focus:border-transparent outline-none text-sm bg-white';

export default function TimelineCMS() {
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';
  const [items, setItems] = useState<AboutTimelineItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Section title state
  const [sectionTitleAr, setSectionTitleAr] = useState('رحلتنا في خدمة كتاب الله');
  const [sectionTitleEn, setSectionTitleEn] = useState('Our Journey in Serving the Book of Allah');
  const [savingHeader, setSavingHeader] = useState(false);
  const [headerSaved, setHeaderSaved] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { icon: 'Rocket' },
  });

  const iconValue = watch('icon');

  const fetchItems = async () => {
    const [d, pageSettings] = await Promise.all([
      aboutTimelineService.getAll(),
      getAboutPageSettings(),
    ]);
    setItems(d);
    if (pageSettings) {
      setSectionTitleAr(pageSettings.timelineTitleAr || 'رحلتنا في خدمة كتاب الله');
      setSectionTitleEn(pageSettings.timelineTitleEn || 'Our Journey in Serving the Book of Allah');
    }
  };
  useEffect(() => { fetchItems(); }, []);

  const handleSaveHeader = async () => {
    if (!user) return;
    setSavingHeader(true);
    try {
      await upsertAboutPageSettings(
        { timelineTitleAr: sectionTitleAr, timelineTitleEn: sectionTitleEn },
        { id: user.uid, name: user.displayName ?? user.email ?? user.uid }
      );
      setHeaderSaved(true);
      toast.success(isAr ? 'تم حفظ عنوان السكشن' : 'Section title saved');
      setTimeout(() => setHeaderSaved(false), 2500);
    } catch {
      toast.error(isAr ? 'حدث خطأ' : 'Error');
    } finally {
      setSavingHeader(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!user) return;
    setIsLoading(true);
    try {
      const payload = { ...data, order: editingId ? (items.find(i => i.id === editingId)?.order ?? items.length) : items.length, isActive: true };
      if (editingId) await aboutTimelineService.update(editingId, payload, { id: user.uid, name: user.displayName ?? user.email ?? user.uid });
      else await aboutTimelineService.add(payload, { id: user.uid, name: user.displayName ?? user.email ?? user.uid });
      toast.success(isAr ? 'تم الحفظ' : 'Saved');
      reset(); setShowForm(false); setEditingId(null); fetchItems();
    } catch { toast.error(isAr ? 'حدث خطأ' : 'Error'); }
    finally { setIsLoading(false); }
  };

  const handleEdit = (item: AboutTimelineItem) => {
    setEditingId(item.id);
    setShowForm(true);
    reset({ year: item.year, icon: item.icon, titleAr: item.titleAr, titleEn: item.titleEn, descriptionAr: item.descriptionAr, descriptionEn: item.descriptionEn });
  };
  const handleDelete = async (item: AboutTimelineItem) => {
    if (!user || !confirm(isAr ? 'هل أنت متأكد؟' : 'Sure?')) return;
    await aboutTimelineService.remove(item.id, { id: user.uid, name: user.displayName ?? user.email ?? user.uid }, item);
    toast.success(isAr ? 'تم الحذف' : 'Deleted');
    fetchItems();
  };
  const handleToggle = async (item: AboutTimelineItem) => {
    if (!user) return;
    await aboutTimelineService.update(item.id, { isActive: !item.isActive }, { id: user.uid, name: user.displayName ?? user.email ?? user.uid }, item);
    fetchItems();
  };

  return (
    <div className="space-y-6">
      {/* ── Section Title Card ── */}
      <div className="bg-amber-50/50 border border-amber-200/80 p-5 rounded-2xl space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#0F3D36]">
            <Type size={18} className="text-[#C8A97E]" />
            <h3 className="text-sm font-bold">
              {isAr ? 'عنوان سكشن رحلتنا (في صفحة من نحن)' : 'Timeline Section Title (In About Page)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={handleSaveHeader}
            disabled={savingHeader}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold transition-all shadow-sm ${
              headerSaved
                ? 'bg-green-600 text-white'
                : 'bg-[#0F3D36] hover:bg-[#185047] text-white disabled:opacity-50'
            }`}
          >
            <Save size={13} />
            {savingHeader ? '...' : headerSaved ? (isAr ? 'تم الحفظ ✓' : 'Saved ✓') : (isAr ? 'حفظ العنوان' : 'Save Title')}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {isAr ? 'العنوان الرئيسي (عربي)' : 'Title (AR)'}
            </label>
            <input
              type="text"
              value={sectionTitleAr}
              onChange={(e) => setSectionTitleAr(e.target.value)}
              dir="rtl"
              placeholder="رحلتنا في خدمة كتاب الله"
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {isAr ? 'العنوان الرئيسي (إنجليزي)' : 'Title (EN)'}
            </label>
            <input
              type="text"
              value={sectionTitleEn}
              onChange={(e) => setSectionTitleEn(e.target.value)}
              placeholder="Our Journey in Serving the Book of Allah"
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-sm bg-white focus:ring-2 focus:ring-[#0F3D36]/20 focus:border-[#0F3D36] outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t pt-4 border-gray-100">
        <h2 className="text-lg font-bold text-[#0F3D36]">{isAr ? 'المحطات التاريخية' : 'Milestones'}</h2>
        <button onClick={() => { setShowForm(true); setEditingId(null); reset({ year: '', icon: 'Rocket', titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '' }); }} className="flex items-center gap-2 bg-[#0F3D36] text-white px-4 py-2 rounded-xl hover:bg-[#0F3D36]/90 text-sm font-semibold">
          <Plus size={16} />{isAr ? 'إضافة محطة' : 'Add Milestone'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="bg-[#F8F6F3] p-6 rounded-2xl border border-[#E5E7EB] space-y-4 shadow-sm">
          <h3 className="font-bold text-[#0F3D36]">{editingId ? (isAr ? 'تعديل المحطة' : 'Edit Milestone') : (isAr ? 'محطة جديدة' : 'New Milestone')}</h3>

          {/* Lucide Icon Picker */}
          <LucideIconPicker
            value={iconValue}
            onChange={(val) => setValue('icon', val, { shouldValidate: true })}
            label={isAr ? 'اختر أيقونة المحطة (Lucide Icon)' : 'Select Milestone Icon (Lucide)'}
            error={errors.icon?.message}
          />

          <div className="grid md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'السنة / التاريخ' : 'Year / Date'}</label>
              <input {...register('year')} placeholder="2020" dir="ltr" className={inputCls} />
              {errors.year && <p className="text-red-500 text-xs mt-1">{errors.year.message}</p>}
            </div>
            <div />
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'العنوان (عربي)' : 'Title (AR)'}</label><input {...register('titleAr')} className={inputCls} />{errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}</div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label><input {...register('titleEn')} dir="ltr" className={inputCls} />{errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}</div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'الوصف (عربي)' : 'Desc (AR)'}</label><textarea {...register('descriptionAr')} className={inputCls + ' min-h-[70px] resize-y'} />{errors.descriptionAr && <p className="text-red-500 text-xs mt-1">{errors.descriptionAr.message}</p>}</div>
            <div><label className="block text-sm font-medium text-gray-700 mb-1">{isAr ? 'الوصف (إنجليزي)' : 'Desc (EN)'}</label><textarea {...register('descriptionEn')} dir="ltr" className={inputCls + ' min-h-[70px] resize-y'} />{errors.descriptionEn && <p className="text-red-500 text-xs mt-1">{errors.descriptionEn.message}</p>}</div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isLoading} className="bg-[#0F3D36] text-white px-6 py-2 rounded-xl text-sm font-bold disabled:opacity-50 hover:bg-[#185047] transition-colors shadow">{isLoading ? '...' : isAr ? 'حفظ' : 'Save'}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); reset(); }} className="border border-gray-300 px-6 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-50 font-medium">{isAr ? 'إلغاء' : 'Cancel'}</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {items.length === 0 && <p className="text-center text-gray-400 py-8">{isAr ? 'لا توجد محطات بعد' : 'No milestones yet'}</p>}
        {items.map((item) => (
          <div key={item.id} className={`flex items-center gap-4 bg-white p-4 rounded-2xl border transition-all ${item.isActive ? 'border-[#E5E7EB] hover:shadow-sm' : 'border-dashed border-gray-300 opacity-60'}`}>
            <GripVertical size={16} className="text-gray-300 cursor-grab" />
            <div className="w-12 h-12 rounded-xl bg-[#C8A97E]/10 text-[#C8A97E] flex flex-col items-center justify-center flex-shrink-0">
              <span className="font-bold text-xs">{item.year}</span>
              <DynamicLucideIcon name={item.icon} size={14} className="mt-0.5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[#1F2937] text-sm">{isAr ? item.titleAr : item.titleEn}</p>
              <p className="text-gray-400 text-xs truncate">{isAr ? item.descriptionAr : item.descriptionEn}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => handleToggle(item)}>{item.isActive ? <ToggleRight size={22} className="text-[#0F3D36]" /> : <ToggleLeft size={22} className="text-gray-400" />}</button>
              <button onClick={() => handleEdit(item)} className="p-2 text-gray-400 hover:text-[#0F3D36] hover:bg-gray-50 rounded-xl"><Pencil size={15} /></button>
              <button onClick={() => handleDelete(item)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}



