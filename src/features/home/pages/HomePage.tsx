import SeoHead from '@/shared/components/seo/SeoHead';
import { useLanguageStore } from '@/shared/store/language.store';
import { useContactInfo } from '@/features/website-content/hooks';
import { SITE_URL } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';
import HeroSection from '../sections/HeroSection';
import FeaturesSection from '../sections/FeaturesSection';
import AboutSection from '../sections/AboutSection';
import StatisticsSection from '../sections/StatisticsSection';
import ProgramsSection from '../sections/ProgramsSection';
import TeachersSection from '../sections/TeachersSection';
import CTASection from '../sections/CTASection';

export default function HomePage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const { data: contact } = useContactInfo();

  const sameAs = [
    contact?.facebook,
    contact?.instagram,
    contact?.youtube,
    contact?.telegram,
  ].filter((link): link is string => Boolean(link && link.trim()));

  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': ['Organization', 'EducationalOrganization'],
      name: 'وحي أكاديمي',
      alternateName: ['Wahy Academy', 'أكاديمية وحي', 'Wahy Quran Academy'],
      url: SITE_URL,
      logo: `${SITE_URL}/web-app-manifest-512x512.png`,
      description: isAr ? SEO_PAGES.home.descriptionAr : SEO_PAGES.home.descriptionEn,
      sameAs: sameAs.length > 0 ? sameAs : undefined,
      areaServed: 'Worldwide',
      availableLanguage: ['ar', 'en'],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'وحي أكاديمي',
      alternateName: ['Wahy Academy', 'أكاديمية وحي', 'Wahy Quran Academy'],
      url: SITE_URL,
    },
  ];

  return (
    <>
      <SeoHead
        {...SEO_PAGES.home}
        language={language}
        url="/"
        jsonLd={homeJsonLd}
      />

      <HeroSection />
      <FeaturesSection />
      <AboutSection />
      <StatisticsSection />
      <ProgramsSection />
      <TeachersSection />
      <CTASection />
    </>
  );
}
