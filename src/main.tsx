import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Every route is served as prerendered HTML (scripts/prerender.mjs), so <head> already
// contains that route's title/description/canonical/OG tags. React 19 hoists the tags
// Helmet renders into <head> and keeps references to them, so the prerendered copies must
// be gone before React mounts or React ends up owning detached nodes and the first
// client-side navigation throws. Runs before mount; non-JS crawlers still get the
// prerendered tags.
const PRERENDERED_SEO_SELECTOR = [
  'title',
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
].join(',')

document.head
  .querySelectorAll(PRERENDERED_SEO_SELECTOR)
  .forEach((node) => node.remove())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
