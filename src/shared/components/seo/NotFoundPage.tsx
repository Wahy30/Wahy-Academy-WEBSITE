import { Link, useLocation } from 'react-router-dom';
import SeoHead from '@/shared/components/seo/SeoHead';
import { useLanguageStore } from '@/shared/store/language.store';

export default function NotFoundPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const location = useLocation();

  return (
    <>
      <SeoHead
        titleAr="الصفحة غير موجودة"
        titleEn="Page Not Found"
        descriptionAr="عذراً، الصفحة التي تبحث عنها غير موجودة في وحي أكاديمي."
        descriptionEn="Sorry, the page you are looking for was not found on Wahy Academy."
        language={language}
        url={location.pathname || '/404'}
        noIndex
      />
      <section className="min-h-[70vh] bg-[#F8F6F3] flex items-center justify-center px-4 pt-28 pb-20">
        <div className="max-w-md w-full text-center space-y-5">
          <p className="text-6xl font-extrabold text-[#C8A97E]">404</p>
          <h1 className="text-2xl md:text-3xl font-bold text-[#0F3D36]">
            {isAr ? 'الصفحة غير موجودة' : 'Page Not Found'}
          </h1>
          <p className="text-[#6B7280] text-sm md:text-base leading-relaxed">
            {isAr
              ? 'عذراً، الرابط الذي حاولت الوصول إليه غير متاح أو تم نقله.'
              : 'Sorry, the page you requested could not be found.'}
          </p>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex items-center justify-center bg-[#0F3D36] hover:bg-[#145A50] text-white font-semibold px-7 py-3 rounded-[12px] transition-colors text-sm"
            >
              {isAr ? 'العودة إلى الرئيسية' : 'Back to Home'}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
