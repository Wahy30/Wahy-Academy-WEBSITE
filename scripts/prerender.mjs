import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import sirv from 'sirv';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const STATIC_ROUTES = [
  '/',
  '/about',
  '/programs',
  '/teachers',
  '/contact',
  '/privacy',
  '/terms',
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

function getRoutesToPrerender() {
  const coursesFile = path.join(DIST_DIR, '.prerender-courses.json');
  let courseRoutes = [];
  if (fs.existsSync(coursesFile)) {
    try {
      const ids = JSON.parse(fs.readFileSync(coursesFile, 'utf8'));
      if (Array.isArray(ids)) {
        courseRoutes = ids.map((id) => `/courses/${id}`);
      }
    } catch {
      // ignore parse errors
    }
  }
  return [...STATIC_ROUTES, ...courseRoutes];
}

function findLocalBrowserExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const candidates =
    process.platform === 'win32'
      ? [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
          'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
        ]
      : process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];

  return candidates.find((p) => fs.existsSync(p)) || null;
}

async function launchBrowser() {
  const isServerlessLinux =
    process.platform === 'linux' && (process.env.VERCEL || !findLocalBrowserExecutable());

  if (isServerlessLinux) {
    const executablePath = await chromium.executablePath();
    return puppeteer.launch({
      args: chromium.args,
      defaultViewport: { width: 1280, height: 800 },
      executablePath,
      headless: true,
    });
  }

  const executablePath = findLocalBrowserExecutable();
  if (!executablePath) {
    return null;
  }

  return puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1280, height: 800 },
  });
}

function startStaticServer() {
  const serve = sirv(DIST_DIR, { single: true });
  const server = http.createServer((req, res) => serve(req, res));

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to bind local prerender server'));
        return;
      }
      resolve({ server, port: address.port });
    });
  });
}

function getOutputPath(route) {
  if (route === '/') {
    return path.join(DIST_DIR, 'index.html');
  }
  const clean = route.replace(/^\/+/, '');
  return path.join(DIST_DIR, clean, 'index.html');
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('[prerender] dist/ directory does not exist. Run vite build first.');
    process.exit(1);
  }

  loadEnvFallback();
  if (!process.env.VITE_FIREBASE_PROJECT_ID || !process.env.VITE_FIREBASE_API_KEY) {
    console.warn(
      '[prerender] WARNING: VITE_FIREBASE_* env vars are missing. Dynamic Firestore sections may be empty.'
    );
  }

  const browser = await launchBrowser();
  if (!browser) {
    console.warn(
      '[prerender] WARNING: No Chrome/Chromium executable found (set CHROME_PATH). Skipping prerender.'
    );
    return;
  }

  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  // Render '/' last so sirv continues serving the clean Vite index.html shell for all inner routes
  const routes = getRoutesToPrerender().sort((a, b) => (a === '/' ? 1 : b === '/' ? -1 : 0));
  const failedRoutes = [];

  try {
    const page = await browser.newPage();

    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('i18nextLng', 'ar');
      localStorage.setItem(
        'wahy-language',
        JSON.stringify({ state: { language: 'ar' }, version: 0 })
      );
    });

    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      const resourceType = req.resourceType();
      if (
        url.includes('google-analytics.com') ||
        url.includes('googletagmanager.com') ||
        resourceType === 'font' ||
        resourceType === 'media'
      ) {
        req.abort();
        return;
      }
      req.continue();
    });

    for (const route of routes) {
      const targetUrl = `${baseUrl}${route}`;
      try {
        await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await page.waitForFunction(
          () => {
            const hasSpinner = Boolean(document.querySelector('.animate-spin'));
            const hasH1 = Boolean(document.querySelector('h1'));
            const canonicalHref =
              document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
            const hasCanonical = canonicalHref.startsWith('https://www.wahyacademy.online');
            return !hasSpinner && hasH1 && hasCanonical && document.title.trim().length > 0;
          },
          { timeout: 20000 }
        );
        // Wait briefly for Firestore sections to settle (do not fail if a sub-section still pulses)
        await page
          .waitForFunction(() => !document.querySelector('.animate-pulse'), { timeout: 5000 })
          .catch(() => {});
        await new Promise((r) => setTimeout(r, 300));

        const meta = await page.evaluate(() => {
          const dedupe = (selector) => {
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
          dedupe('title');
          dedupe('meta[name="description"]');
          dedupe('link[rel="canonical"]');
          return {
            title: document.title,
            canonical:
              document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
            titleCount: document.querySelectorAll('title').length,
            descCount: document.querySelectorAll('meta[name="description"]').length,
            canonicalCount: document.querySelectorAll('link[rel="canonical"]').length,
          };
        });

        const html = await page.content();
        const outFile = getOutputPath(route);
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, html, 'utf8');

        console.log(
          `[prerender] ${route} -> title="${meta.title}" canonical="${meta.canonical}" (t:${meta.titleCount}, d:${meta.descCount}, c:${meta.canonicalCount})`
        );
      } catch (err) {
        console.warn(`[prerender] FAILED ${route}: ${err.message}`);
        failedRoutes.push(route);
      }
    }
  } finally {
    await browser.close();
    server.close();
    const coursesFile = path.join(DIST_DIR, '.prerender-courses.json');
    if (fs.existsSync(coursesFile)) {
      fs.unlinkSync(coursesFile);
    }
  }

  if (failedRoutes.length > 0) {
    console.warn(
      `[prerender] WARNING: Failed to prerender ${failedRoutes.length} route(s) (falling back to SPA shell): ${failedRoutes.join(', ')}`
    );
  }
}

main();
