/**
 * Live address for canonical URLs, share cards and the sitemap.
 * NEXT_PUBLIC_SITE_URL wins (set it for a custom domain); on Vercel the production domain is used automatically.
 */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000")
).replace(/\/$/, "");
