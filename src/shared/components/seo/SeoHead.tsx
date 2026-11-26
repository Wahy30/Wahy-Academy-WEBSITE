import { Helmet } from 'react-helmet-async';

interface SeoHeadProps {
  titleAr: string;
  titleEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  language: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>;
}

const SITE_NAME_AR = 'وحي أكاديمي';
const SITE_NAME_EN = 'Wahy Academy';
const DEFAULT_IMAGE = '/og-image.jpg';
const SITE_URL = 'https://wahyacademy.online';

export default function SeoHead({
  titleAr,
  titleEn,
  descriptionAr = 'وحي أكاديمي - منصة متكاملة لتحفيظ القرآن الكريم وتعليم علومه، نجمع بين القيم الأصيلة والطرق الحديثة في التعليم.',
  descriptionEn = 'Wahy Academy - An integrated platform for Quran memorization and Islamic education, combining authentic values with modern teaching methods.',
  image = DEFAULT_IMAGE,
  url = '',
  type = 'website',
  language,
  noIndex = false,
  jsonLd,
}: SeoHeadProps) {
  const isAr = language === 'ar';
  const title = isAr ? `${titleAr} | ${SITE_NAME_AR}` : `${titleEn} | ${SITE_NAME_EN}`;
  const description = isAr ? descriptionAr : descriptionEn;
  const canonicalUrl = `${SITE_URL}${url}`;
  const ogImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

  return (
    <Helmet>
      {/* Primary */}
      <html lang={language} dir={isAr ? 'rtl' : 'ltr'} />
      <title>{title}</title>
      <meta name="description" content={description} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={isAr ? SITE_NAME_AR : SITE_NAME_EN} />
      <meta property="og:locale" content={isAr ? 'ar_SA' : 'en_US'} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}
