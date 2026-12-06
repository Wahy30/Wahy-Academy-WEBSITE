import { useState, useEffect } from 'react';
import SeoHead from '@/shared/components/seo/SeoHead';
import { buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';
import { motion } from 'framer-motion';
import { ShieldCheck, FileText, CheckCircle2 } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { getPrivacyContent, getTermsContent, type LegalPageContent } from '../services/legal.service';

interface Props {
  type: 'privacy' | 'terms';
}

export default function PublicLegalPage({ type }: Props) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const isPrivacy = type === 'privacy';

  const [content, setContent] = useState<LegalPageContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = isPrivacy ? await getPrivacyContent() : await getTermsContent();
        setContent(data);
      } catch (err) {
        console.error('Failed to load legal content:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [type, isPrivacy]);

  const title = isAr ? content?.titleAr : content?.titleEn;
  const subtitle = isAr ? content?.subtitleAr : content?.subtitleEn;

  const legalSeo = isPrivacy ? SEO_PAGES.privacy : SEO_PAGES.terms;
  const legalPath = isPrivacy ? '/privacy' : '/terms';

  return (
    <>
      <SeoHead
        titleAr={content?.titleAr ? `${content.titleAr} | وحي أكاديمي` : legalSeo.titleAr}
        titleEn={content?.titleEn ? `${content.titleEn} | Wahy Academy` : legalSeo.titleEn}
        descriptionAr={(content?.subtitleAr || legalSeo.descriptionAr).slice(0, 155)}
        descriptionEn={(content?.subtitleEn || legalSeo.descriptionEn).slice(0, 155)}
        noBrandSuffix
        language={language}
        url={legalPath}
        jsonLd={buildBreadcrumbJsonLd([
          { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
          {
            name: isAr
              ? (content?.titleAr || (isPrivacy ? 'سياسة الخصوصية' : 'الشروط والأحكام'))
              : (content?.titleEn || (isPrivacy ? 'Privacy Policy' : 'Terms & Conditions')),
            path: legalPath,
          },
        ])}
      />

      {/* Header Banner */}
      <div className="bg-[#0F3D36] text-white pt-28 pb-14">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 text-center space-y-3">
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mx-auto text-[#C8A97E]">
            {isPrivacy ? <ShieldCheck size={28} /> : <FileText size={28} />}
          </div>
          <h1 className="text-3xl md:text-5xl font-bold">{title}</h1>
          {subtitle && (
            <p className="text-white/80 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <section className="py-16 bg-[#F8F6F3]">
        <div className="max-w-4xl mx-auto px-4 lg:px-8">
          {loading ? (
            <div className="py-20 text-center text-gray-500 space-y-4">
              <div className="w-10 h-10 border-4 border-[#0F3D36] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm">{isAr ? 'جاري التحميل...' : 'Loading...'}</p>
            </div>
          ) : !content || !content.sections || content.sections.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-gray-200 text-center text-gray-400">
              <FileText size={40} className="mx-auto mb-2 opacity-30" />
              <p className="text-sm">{isAr ? 'لا يوجد محتوى متاح حالياً' : 'No content available currently'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {content.sections.map((section, idx) => {
                const secTitle = isAr ? section.titleAr : section.titleEn;
                const secDesc = isAr ? section.descriptionAr : section.descriptionEn;

                return (
                  <motion.div
                    key={section.id || idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white p-8 rounded-3xl border border-gray-200/80 shadow-sm space-y-4"
                  >
                    <div className="flex items-center gap-3">
                      <CheckCircle2 size={22} className="text-[#C8A97E] shrink-0" />
                      <h2 className="text-lg md:text-xl font-bold text-[#0F3D36]">
                        {secTitle}
                      </h2>
                    </div>
                    <p className="text-gray-700 leading-relaxed text-sm md:text-base whitespace-pre-line ps-8">
                      {secDesc}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
