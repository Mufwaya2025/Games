import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // PWA Configuration
  generateEtags: true,
  // Service worker registration
  pwa: {
    dest: "public",
    register: true,
    skipWaiting: false,
    disable: process.env.NODE_ENV === "development",
    runtimeCaching: {
      urlPatterns: [/\/api\/.*/],
    },
    buildExcludes: [/middleware-manifest\.json$/],
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
