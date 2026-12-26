import type { NextConfig } from "next";

// Only these outside addresses are ever contacted by the page: map tiles, the click counter and the demo backends.
const csp = [
  "default-src 'self'",
  // The pages are prerendered, so Next's inline scripts can't carry a per-request nonce. Dev tooling also needs eval.
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://tile.openstreetmap.org",
  "font-src 'self' data:",
  "connect-src 'self' data: blob: https://abacus.jasoncameron.dev https://*.onrender.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // "production", "preview" or "development" on Vercel; empty elsewhere. Decides which visitor counter is used.
  env: { NEXT_PUBLIC_DEPLOY_ENV: process.env.VERCEL_ENV ?? "" },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // The chatbot reads src/data/knowledge.md at runtime; make sure it ships with the API route.
  outputFileTracingIncludes: {
    "/api/chat": ["./src/data/knowledge.md"],
  },
};

export default nextConfig;
