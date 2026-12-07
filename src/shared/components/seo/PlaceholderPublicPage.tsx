import { useLocation } from 'react-router-dom';
import SeoHead from '@/shared/components/seo/SeoHead';
import { useLanguageStore } from '@/shared/store/language.store';

interface PlaceholderPublicPageProps {
  titleAr: string;
  titleEn: string;
  headingAr: string;
  headingEn: string;
}

export default function PlaceholderPublicPage({
  titleAr,
  titleEn,
  headingAr,
  headingEn,
}: PlaceholderPublicPageProps) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const location = useLocation();

  return (
    <>
      <SeoHead
        titleAr={titleAr}
        titleEn={titleEn}
        language={language}
        url={location.pathname}
        noIndex
      />
      <div className="pt-32 pb-24 text-center text-2xl text-[#0F3D36] bg-[#F8F6F3] min-h-[60vh]">
        <h1>{isAr ? headingAr : headingEn}</h1>
      </div>
    </>
  );
}
