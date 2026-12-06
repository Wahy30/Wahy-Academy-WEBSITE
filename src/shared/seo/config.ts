export const SITE_URL = 'https://www.wahyacademy.online';
export const SITE_NAME_AR = 'وحي أكاديمي';
export const SITE_NAME_EN = 'Wahy Academy';
export const DEFAULT_OG_IMAGE = '/og-image.jpg';

export function buildCanonicalUrl(path: string): string {
  if (!path || path === '/') {
    return `${SITE_URL}/`;
  }
  const cleanPath = path.split('?')[0].split('#')[0];
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  const withoutTrailingSlash = normalized.replace(/\/+$/, '');
  return `${SITE_URL}${withoutTrailingSlash || '/'}`;
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path),
    })),
  };
}
