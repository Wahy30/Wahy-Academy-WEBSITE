import SeoHead from '@/shared/components/seo/SeoHead';
import { useLanguageStore } from '@/shared/store/language.store';
import { useEffect, useState } from 'react';
import { getAboutPageSettings } from '@/features/website-content/about.service';
import type { AboutPageDocument } from '@/features/website-content/about.types';
import { SITE_URL, buildBreadcrumbJsonLd } from '@/shared/seo/config';
import { SEO_PAGES } from '@/shared/seo/pages';

import AboutHero from '../sections/AboutHero';
import AboutStory from '../sections/AboutStory';
import AboutFeatures from '../sections/AboutFeatures';
import AboutTimeline from '../sections/AboutTimeline';
import AboutStatistics from '../sections/AboutStatistics';
import AboutMethodology from '../sections/AboutMethodology';
import AboutManagement from '../sections/AboutManagement';
import AboutCTA from '../sections/AboutCTA';

export default function AboutPage() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  
  const [data, setData] = useState<AboutPageDocument | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const settings = await getAboutPageSettings();
        setData(settings);
      } catch (error) {
        console.error("Failed to load about page settings", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const aboutJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: isAr ? SEO_PAGES.about.titleAr : SEO_PAGES.about.titleEn,
      description: isAr ? SEO_PAGES.about.descriptionAr : SEO_PAGES.about.descriptionEn,
      url: `${SITE_URL}/about`,
    },
    buildBreadcrumbJsonLd([
      { name: isAr ? 'الرئيسية' : 'Home', path: '/' },
      { name: isAr ? 'من نحن' : 'About Us', path: '/about' },
    ]),
  ];

  return (
    <>
      <SeoHead
        {...SEO_PAGES.about}
        language={language}
        url="/about"
        type="website"
        jsonLd={aboutJsonLd}
      />

      <AboutHero data={data} isLoading={isLoading} />
      <AboutStory data={data} isLoading={isLoading} />
      <AboutFeatures />
      <AboutTimeline />
      <AboutStatistics />
      <AboutMethodology />
      <AboutManagement data={data} isLoading={isLoading} />
      <AboutCTA data={data} isLoading={isLoading} />
    </>
  );
}
