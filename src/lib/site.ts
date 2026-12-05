/**
 * Public origin used for canonical URLs, hreflang, sitemap and structured data.
 * Set NEXT_PUBLIC_SITE_URL to the deployed HTTPS origin (no trailing slash).
 * On Vercel, the production domain is picked up automatically as a fallback.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, '');
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return 'http://localhost:3000';
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = 'Huurbaken';
export const OG_IMAGE = { url: '/huurbaken-altbau.png', width: 1024, height: 1280, alt: 'Huurbaken' };
