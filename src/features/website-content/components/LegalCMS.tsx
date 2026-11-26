import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { Save, Plus, Trash2, ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import {
  getPrivacyContent,
  savePrivacyContent,
  getTermsContent,
  saveTermsContent,
  type LegalPageContent,
} from '../services/legal.service';
import { useLanguageStore } from '@/shared/store/language.store';
import { toast } from 'react-hot-toast';

interface Props {
  type: 'privacy' | 'terms';
}

export default function LegalCMS({ type }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const isPrivacy = type === 'privacy';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset, control } = useForm<LegalPageContent>();
  const { fields, append, remove } = useFieldArray({ control, name: 'sections' });

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = isPrivacy ? await getPrivacyContent() : await getTermsContent();
        reset(data);
      } catch (err) {
        console.error('Failed to load legal content:', err);
        toast.error('فشل تحميل المحتوى');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [type, isPrivacy, reset]);

  const onSubmit = async (data: LegalPageContent) => {
    try {
      setSaving(true);
      if (isPrivacy) {
        await savePrivacyContent(data);
      } else {
        await saveTermsContent(data);
      }
      toast.success('تم حفظ التغييرات بنجاح ✅');
    } catch {
      toast.error('حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-gray-500">
        <div className="animate-spin w-8 h-8 border-4 border-[#0F3D36] border-t-transparent rounded-full mx-auto mb-4" />
        جاري تحميل البيانات...
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center">
            {isPrivacy ? <ShieldCheck size={22} /> : <FileText size={22} />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F3D36]">
              {isPrivacy ? 'إدارة سياسة الخصوصية' : 'إدارة الشروط والأحكام'}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              تعديل العناوين والأقسام والوصف الظاهر للزوار
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={saving}
          className="flex items-center gap-2 bg-[#0F3D36] hover:bg-[#185047] disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl transition-colors text-sm shadow-sm"
        >
          <Save size={16} />
          {saving ? 'جاري الحفظ...' : 'حفظ المحتوى'}
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Main Title & Subtitle */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-[#0F3D36] border-b pb-2">العناوين الرئيسية للصفحة</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">العنوان الرئيسي (عربي)</label>
              <input {...register('titleAr')} className="w-full p-2.5 border rounded-xl text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Main Title (English)</label>
              <input {...register('titleEn')} className="w-full p-2.5 border rounded-xl text-sm" dir="ltr" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">الوصف الفرعي (عربي)</label>
              <textarea {...register('subtitleAr')} rows={2} className="w-full p-2.5 border rounded-xl text-sm resize-none" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Subtitle (English)</label>
              <textarea {...register('subtitleEn')} rows={2} className="w-full p-2.5 border rounded-xl text-sm resize-none" dir="ltr" />
            </div>
          </div>
        </div>

        {/* Dynamic Sections (Title + Description) */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b pb-3">
            <h3 className="font-bold text-sm text-[#0F3D36]">أقسام وبنود الصفحات (عنوان + وصف)</h3>
            <button
              type="button"
              onClick={() => append({ id: String(Date.now()), titleAr: '', titleEn: '', descriptionAr: '', descriptionEn: '', order: fields.length + 1 })}
              className="flex items-center gap-1.5 bg-[#C8A97E] hover:bg-[#b8956a] text-[#0F3D36] font-bold text-xs px-4 py-2 rounded-xl transition-colors"
            >
              <Plus size={14} /> إضافة بند جديد
            </button>
          </div>

          <div className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="p-5 border border-gray-200 rounded-2xl bg-gray-50/50 space-y-4 relative">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#0F3D36] bg-[#0F3D36]/10 px-3 py-1 rounded-full">
                    بند #{index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                    title="حذف البند"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">عنوان البند (عربي)</label>
                    <input {...register(`sections.${index}.titleAr`)} placeholder="مثال: جمع المعلومات والتسجيل" className="w-full p-2.5 border rounded-xl text-sm bg-white" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Section Title (English)</label>
                    <input {...register(`sections.${index}.titleEn`)} placeholder="E.g. Data Collection" className="w-full p-2.5 border rounded-xl text-sm bg-white" dir="ltr" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">تفاصيل ووصف البند (عربي)</label>
                    <textarea {...register(`sections.${index}.descriptionAr`)} rows={3} placeholder="اكتب الشروط أو السياسات التفصيلية بالعربية..." className="w-full p-2.5 border rounded-xl text-sm bg-white resize-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">Section Description (English)</label>
                    <textarea {...register(`sections.${index}.descriptionEn`)} rows={3} placeholder="Write section details in English..." className="w-full p-2.5 border rounded-xl text-sm bg-white resize-none" dir="ltr" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
