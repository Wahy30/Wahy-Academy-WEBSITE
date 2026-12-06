import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.wahyacademy.online';
const TODAY = new Date().toISOString().split('T')[0];

const STATIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/programs', changefreq: 'weekly', priority: '0.9' },
  { path: '/teachers', changefreq: 'monthly', priority: '0.8' },
  { path: '/contact', changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' },
];

function loadEnvFallback() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

async function fetchPublishedCourseIds() {
  loadEnvFallback();
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  const apiKey = process.env.VITE_FIREBASE_API_KEY;

  if (!projectId || !apiKey) {
    console.warn('[sitemap] VITE_FIREBASE_PROJECT_ID or VITE_FIREBASE_API_KEY missing; using static routes only.');
    return [];
  }

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/courses?pageSize=200&key=${encodeURIComponent(apiKey)}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) {
      console.warn(`[sitemap] Firestore returned ${res.status}; falling back to static routes.`);
      return [];
    }
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    const publishedIds = docs
      .filter((doc) => doc?.fields?.status?.stringValue === 'published')
      .map((doc) => doc.name.split('/').pop())
      .filter(Boolean);

    console.log(`[sitemap] Found ${publishedIds.length} published courses.`);
    return publishedIds;
  } catch (err) {
    console.warn('[sitemap] Could not reach Firestore; falling back to static routes.', err.message);
    return [];
  }
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function main() {
  const courseIds = await fetchPublishedCourseIds();
  const courseRoutes = courseIds.map((id) => ({
    path: `/courses/${id}`,
    changefreq: 'weekly',
    priority: '0.8',
  }));

  const allRoutes = [...STATIC_ROUTES, ...courseRoutes];
  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allRoutes.map(
      (route) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${route.path}`)}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    ),
    '</urlset>',
    '',
  ];

  const xml = xmlLines.join('\n');
  const distDir = path.resolve(process.cwd(), 'dist');
  const publicDir = path.resolve(process.cwd(), 'public');

  if (fs.existsSync(distDir)) {
    fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml, 'utf8');
    fs.writeFileSync(
      path.join(distDir, '.prerender-courses.json'),
      JSON.stringify(courseIds),
      'utf8'
    );
    console.log(`[sitemap] Wrote dist/sitemap.xml (${allRoutes.length} URLs)`);
  }

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), xml, 'utf8');
  console.log(`[sitemap] Wrote public/sitemap.xml (${allRoutes.length} URLs)`);
}

main();
