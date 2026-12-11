import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
