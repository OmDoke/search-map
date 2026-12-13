// Explicit env wins; on Vercel fall back to the project's production domain (auto-exposed system env).
const vercelHost = process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "https://search-map-gamma.vercel.app");
export const SITE_NAME = "Weekend Map Maharashtra";
