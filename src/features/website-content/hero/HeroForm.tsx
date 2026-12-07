import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getHero, updateHero } from '../services';
import { Save, Upload, Pencil, Trash2, AlertTriangle, Loader2, Monitor, Smartphone, Image } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { uploadService } from '@/shared/services/upload/cloudinary';

const mockUser = { id: 'admin1', name: 'Admin User' };

const heroSchema = z.object({
  titleAr: z.string().min(1, 'Required'),
  titleEn: z.string().min(1, 'Required'),
  subtitleAr: z.string().optional(),
  subtitleEn: z.string().optional(),
  descriptionAr: z.string().min(1, 'Required'),
  descriptionEn: z.string().min(1, 'Required'),
  logo: z.string().optional(),
  heroImage: z.string().optional(),
  heroImageMobile: z.string().optional(),
  primaryButtonTextAr: z.string().optional(),
  primaryButtonTextEn: z.string().optional(),
  primaryButtonLink: z.string().optional(),
  secondaryButtonTextAr: z.string().optional(),
  secondaryButtonTextEn: z.string().optional(),
  secondaryButtonLink: z.string().optional(),
  isActive: z.boolean(),
});

type HeroFormValues = z.infer<typeof heroSchema>;

// ── Inline image card with hover Change/Delete + delete confirmation popup ─────
interface ImageCardProps {
  label: string;
  sublabel?: string;
  icon: React.ReactNode;
  value?: string;
  folder: string;
  onClear: () => void;
  onUpload: (url: string) => void;
  aspectClass?: string;
}

const ImageCard: React.FC<ImageCardProps> = ({
  label, sublabel, icon, value, folder, onClear, onUpload, aspectClass = 'aspect-video',
}) => {
  const [uploading, setUploading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.uploadFile(file, folder);
      onUpload(url);
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5 bg-white p-3.5 rounded-2xl border border-gray-200/80 shadow-sm flex flex-col justify-between">
      {/* Label row */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-gray-400">{icon}</span>
          <p className="text-sm font-bold text-gray-800">{label}</p>
        </div>
        {sublabel && <p className="text-xs text-gray-400 leading-tight">{sublabel}</p>}
      </div>

      <input type="file" accept="image/*" ref={inputRef} onChange={handleFile} className="hidden" />

      {value ? (
        <div className="space-y-2.5">
          {/* Image Container with Hover Effects */}
          <div className={`relative group rounded-xl overflow-hidden border border-gray-200 ${aspectClass} bg-gray-50 flex items-center justify-center`}>
            <img src={value} alt={label} className="w-full h-full object-cover" />

            {/* Uploading overlay */}
            {uploading && (
              <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-2 z-10">
                <Loader2 size={24} className="animate-spin text-white" />
                <p className="text-white text-xs font-medium">جاري الرفع...</p>
              </div>
            )}

            {/* Hover quick overlay */}
            {!uploading && (
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center gap-2 z-10">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="p-2 bg-white text-gray-900 rounded-lg shadow hover:bg-gray-100"
                  title="تغيير الصورة"
                >
                  <Pencil size={15} />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setShowConfirm(true); }}
                  className="p-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700"
                  title="حذف الصورة"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>

          {/* Explicit Permanent Action Buttons Under the Image */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="flex items-center justify-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold py-2 px-3 rounded-xl transition-colors border border-gray-200"
            >
              <Pencil size={13} className="text-gray-600" />
              تغيير
            </button>
            <button
              type="button"
              disabled={uploading}
              onClick={() => setShowConfirm(true)}
              className="flex items-center justify-center gap-1.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold py-2 px-3 rounded-xl transition-colors border border-red-200"
            >
              <Trash2 size={13} className="text-red-600" />
              إزالة
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          className={`${aspectClass} border-2 border-dashed border-gray-200 hover:border-[#0F3D36] bg-gray-50/50 hover:bg-[#0F3D36]/5 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all group`}
        >
          {uploading ? (
            <>
              <Loader2 size={26} className="animate-spin text-[#0F3D36] mb-2" />
              <p className="text-xs text-gray-500 font-medium">جاري الرفع...</p>
            </>
          ) : (
            <>
              <Upload size={26} className="text-gray-400 group-hover:text-[#0F3D36] mb-1.5 transition-colors" />
              <p className="text-xs font-bold text-gray-600 group-hover:text-[#0F3D36] transition-colors">اضغط لرفع صورة</p>
              <p className="text-[10px] text-gray-400 mt-0.5">PNG, JPG, WebP</p>
            </>
          )}
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {showConfirm && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowConfirm(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm text-center animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-3 text-red-600">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">هل أنت متأكد من حذف الصورة؟</h3>
            <p className="text-xs text-gray-500 mb-5 leading-relaxed">
              سيتم إزالة <span className="font-bold text-gray-800">"{label}"</span> نهائياً. يمكنك رفع صورة جديدة في أي وقت.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="flex-1 border border-gray-200 text-gray-700 font-bold py-2 rounded-xl hover:bg-gray-50 transition-colors text-xs"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => { onClear(); setShowConfirm(false); }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-xl transition-colors text-xs shadow"
              >
                نعم، إزالة الصورة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── Main HeroForm ─────────────────────────────────────────────────────────────
export const HeroForm: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [originalData, setOriginalData] = useState<any>(null);
  const [saved, setSaved] = useState(false);

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<HeroFormValues>({
    resolver: zodResolver(heroSchema),
  });

  const logoValue = watch('logo');
  const heroImageValue = watch('heroImage');
  const heroImageMobileValue = watch('heroImageMobile');

  useEffect(() => {
    const loadData = async () => {
      const data = await getHero();
      if (data) { setOriginalData(data); reset(data); }
      setLoading(false);
    };
    loadData();
  }, [reset]);

  const onSubmit = async (data: HeroFormValues) => {
    await updateHero(data, mockUser, originalData);
    setOriginalData({ ...originalData, ...data });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  if (loading) return (
    <div className="flex items-center gap-3 text-gray-400 py-12 justify-center">
      <Loader2 size={20} className="animate-spin" />
      <span className="text-sm">{t('common.loading')}</span>
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[#0F3D36]">Hero Section</h2>
          <p className="text-sm text-gray-500 mt-0.5">Manage the homepage hero content, images and CTA buttons</p>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
            saved ? 'bg-green-500 text-white' : 'bg-[#0F3D36] hover:bg-[#185047] text-white disabled:opacity-60'
          }`}
        >
          <Save size={16} />
          {isSubmitting ? 'Saving...' : saved ? 'Saved ✓' : 'Save Changes'}
        </button>
      </div>

      {/* ── Images ── */}
      <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
        <h3 className="text-sm font-bold text-[#0F3D36] mb-5 flex items-center gap-2">
          <Image size={15} className="text-[#C8A97E]" />
          Images
          <span className="text-xs font-normal text-gray-400 ml-1">— hover over an image to change or delete it</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <ImageCard
            label="Academy Logo"
            sublabel="Shown on the right side of the hero"
            icon={<Image size={16} />}
            value={logoValue}
            folder="website/hero"
            aspectClass="aspect-square"
            onClear={() => setValue('logo', '', { shouldValidate: true })}
            onUpload={(url) => setValue('logo', url, { shouldValidate: true })}
          />
          <ImageCard
            label="Background — Desktop"
            sublabel="Screens ≥ 768px wide"
            icon={<Monitor size={16} />}
            value={heroImageValue}
            folder="website/hero"
            aspectClass="aspect-video"
            onClear={() => setValue('heroImage', '', { shouldValidate: true })}
            onUpload={(url) => setValue('heroImage', url, { shouldValidate: true })}
          />
          <ImageCard
            label="Background — Mobile"
            sublabel="Screens < 768px. Falls back to desktop."
            icon={<Smartphone size={16} />}
            value={heroImageMobileValue}
            folder="website/hero"
            aspectClass="aspect-video"
            onClear={() => setValue('heroImageMobile', '', { shouldValidate: true })}
            onUpload={(url) => setValue('heroImageMobile', url, { shouldValidate: true })}
          />
        </div>
      </div>

      {/* ── Text Content ── */}
      <form className="space-y-6">
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
          <h3 className="text-sm font-bold text-[#0F3D36] mb-4">Text Content</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title (Ar)</label>
              <input {...register('titleAr')} dir="rtl" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              <p className="text-xs text-gray-500 mt-1" dir="rtl">
                يُفضّل أن يتضمن العنوان الرئيسي عبارة «تحفيظ القرآن» لتحسين الظهور في نتائج البحث.
              </p>
              {errors.titleAr && <p className="text-red-500 text-xs mt-1">{errors.titleAr.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Title (En)</label>
              <input {...register('titleEn')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              {errors.titleEn && <p className="text-red-500 text-xs mt-1">{errors.titleEn.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subtitle (Ar)</label>
              <input {...register('subtitleAr')} dir="rtl" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Subtitle (En)</label>
              <input {...register('subtitleEn')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description (Ar)</label>
              <textarea {...register('descriptionAr')} rows={3} dir="rtl" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white resize-none" />
              {errors.descriptionAr && <p className="text-red-500 text-xs mt-1">{errors.descriptionAr.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description (En)</label>
              <textarea {...register('descriptionEn')} rows={3} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white resize-none" />
              {errors.descriptionEn && <p className="text-red-500 text-xs mt-1">{errors.descriptionEn.message}</p>}
            </div>
          </div>
        </div>

        {/* ── CTA Buttons ── */}
        <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-5">
          <h3 className="text-sm font-bold text-[#0F3D36]">CTA Buttons</h3>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">Primary Button</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Text (Ar)</label>
                <input {...register('primaryButtonTextAr')} dir="rtl" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Text (En)</label>
                <input {...register('primaryButtonTextEn')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Link URL</label>
                <input {...register('primaryButtonLink')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">Secondary Button</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Text (Ar)</label>
                <input {...register('secondaryButtonTextAr')} dir="rtl" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Text (En)</label>
                <input {...register('secondaryButtonTextEn')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Link URL</label>
                <input {...register('secondaryButtonLink')} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D36]/30 focus:border-[#0F3D36] transition bg-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ── Visibility toggle ── */}
        <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100">
          <input type="checkbox" id="heroIsActive" {...register('isActive')} className="h-4 w-4 text-[#0F3D36] border-gray-300 rounded focus:ring-[#0F3D36]" />
          <label htmlFor="heroIsActive" className="text-sm font-semibold text-gray-700 cursor-pointer">
            Show hero section on homepage
          </label>
        </div>
      </form>
    </div>
  );
};
