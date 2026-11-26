import { useLanguageStore } from '@/shared/store/language.store';

interface PlaceholderPageProps {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  icon: string;
}

export default function PlaceholderPage({
  titleAr,
  titleEn,
  descriptionAr,
  descriptionEn,
  icon,
}: PlaceholderPageProps) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-6">{icon}</div>
      <h2 className="text-2xl font-bold text-[#0F3D36] mb-3">
        {isAr ? titleAr : titleEn}
      </h2>
      <p className="text-[#6B7280] max-w-sm text-sm leading-relaxed mb-8">
        {isAr ? descriptionAr : descriptionEn}
      </p>
      <div className="inline-flex items-center gap-2 bg-[#0F3D36]/10 text-[#0F3D36] text-sm font-medium px-4 py-2 rounded-full">
        <div className="w-2 h-2 rounded-full bg-[#C8A97E] animate-pulse" />
        {isAr ? 'قيد التطوير' : 'Coming Soon'}
      </div>
    </div>
  );
}
