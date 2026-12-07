import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  SITE_URL,
  SITE_NAME_AR,
  SITE_NAME_EN,
  DEFAULT_OG_IMAGE,
  buildCanonicalUrl,
} from '@/shared/seo/config';

export type JsonLdObject = Record<string, unknown>;

interface SeoHeadProps {
  titleAr: string;
  titleEn: string;
  descriptionAr?: string;
  descriptionEn?: string;
  image?: string;
  imageAlt?: string;
  url: string;
  type?: 'website' | 'article' | 'profile';
  language: string;
  noIndex?: boolean;
  noBrandSuffix?: boolean;
  jsonLd?: JsonLdObject | JsonLdObject[];
}

function stripUndefined(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .map(stripUndefined)
      .filter((item) => item !== undefined && item !== null);
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        result[k] = stripUndefined(v);
      }
    }
    return result;
  }
  return value;
}

export default function SeoHead({
  titleAr,
  titleEn,
  descriptionAr = 'أكاديمية وحي لتحفيظ القرآن الكريم وتعليم التجويد أونلاين للأطفال والكبار مع معلمين ومعلمات متخصصين.',
  descriptionEn = 'Wahy Quran Academy: online Quran memorization and Tajweed classes for kids and adults with certified Quran teachers.',
  image = DEFAULT_OG_IMAGE,
  imageAlt,
  url,
  type = 'website',
  language,
  noIndex = false,
  noBrandSuffix = false,
  jsonLd,
}: SeoHeadProps) {
  const isAr = language === 'ar';
  const rawTitle = isAr ? titleAr : titleEn;
  const siteName = isAr ? SITE_NAME_AR : SITE_NAME_EN;
  const title = noBrandSuffix ? rawTitle : `${rawTitle} | ${siteName}`;
  const description = isAr ? descriptionAr : descriptionEn;
  const canonicalUrl = buildCanonicalUrl(url);
  const ogImage = image.startsWith('http')
    ? image
    : `${SITE_URL}${image.startsWith('/') ? image : `/${image}`}`;
  const ogImageAlt =
    imageAlt ||
    (isAr
      ? 'وحي أكاديمي لتحفيظ القرآن الكريم'
      : 'Wahy Academy - Online Quran Memorization');

  const jsonLdList = jsonLd
    ? (Array.isArray(jsonLd) ? jsonLd : [jsonLd]).map((item) =>
        stripUndefined(item)
      )
    : [];

  // Remove static fallback tags from index.html once Helmet mounts its page-specific tags
  useEffect(() => {
    const dedupe = (selector: string) => {
      const nodes = Array.from(document.head.querySelectorAll(selector));
      if (nodes.length <= 1) return;
      for (const node of nodes) {
        if (node.hasAttribute('data-static-seo')) {
          node.remove();
        }
      }
      const remaining = document.head.querySelectorAll(selector);
      for (let i = 1; i < remaining.length; i++) {
        remaining[i].remove();
      }
    };
    const id = window.requestAnimationFrame(() => {
      dedupe('title');
      dedupe('meta[name="description"]');
      dedupe('link[rel="canonical"]');
    });
    return () => window.cancelAnimationFrame(id);
  }, [title, description, canonicalUrl]);

  return (
    <Helmet>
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
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={ogImageAlt} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content={isAr ? 'ar_AR' : 'en_US'} />
      <meta property="og:locale:alternate" content={isAr ? 'en_US' : 'ar_AR'} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={ogImageAlt} />

      {/* JSON-LD Structured Data */}
      {jsonLdList.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
}
