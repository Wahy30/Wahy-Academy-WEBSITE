import SeoHead from '@/shared/components/seo/SeoHead';
import { useLanguageStore } from '@/shared/store/language.store';
import HeroSection from '../sections/HeroSection';
import FeaturesSection from '../sections/FeaturesSection';
import AboutSection from '../sections/AboutSection';
import StatisticsSection from '../sections/StatisticsSection';
import ProgramsSection from '../sections/ProgramsSection';
import TeachersSection from '../sections/TeachersSection';
import CTASection from '../sections/CTASection';

const homeJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'EducationalOrganization',
  name: 'Wahy Academy',
  alternateName: 'وحي أكاديمي',
  url: 'https://wahyacademy.online',
  description: 'An integrated platform for Quran memorization and Islamic education.',
  sameAs: [],
};

export default function HomePage() {
  const { language } = useLanguageStore();

  return (
    <>
      <SeoHead
        titleAr="الرئيسية"
        titleEn="Home"
        descriptionAr="وحي أكاديمي منصة متكاملة لتحفيظ القرآن الكريم، نجمع بين القيم الأصيلة والطرق الحديثة في التعليم. سجّل الآن في أفضل دورات تحفيظ القرآن أونلاين."
        descriptionEn="Wahy Academy is an integrated platform for Quran memorization and Islamic education online. Join now and start your Quran learning journey."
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
