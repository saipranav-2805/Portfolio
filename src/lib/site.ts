/** Set NEXT_PUBLIC_SITE_URL to the live domain once deployed (canonical URLs, share cards, sitemap). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
