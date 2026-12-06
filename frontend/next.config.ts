import type { NextConfig } from "next";

const backendApiUrl =
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://vocari-api.fly.dev";

const nextConfig: NextConfig = {
  // Proxy API requests to FastAPI backend
  async rewrites() {
    return [
      // Paths que ya incluyen /v1 (mayoría de llamadas desde pages)
      {
        source: "/api/v1/:path*",
        destination: `${backendApiUrl}/api/v1/:path*`,
      },
      // Paths sin /v1 (auth-store, token refresh, etc.)
      {
        source: "/api/:path*",
        destination: `${backendApiUrl}/api/v1/:path*`,
      },
    ];
  },

  // Image optimization
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com", // Google profile pictures
      },
    ],
  },

  // Strict mode for development
  reactStrictMode: true,

  // Standalone output is only for the Docker image. Vercel builds with its own
  // adapter, which fails when standalone output is enabled.
  output: process.env.VERCEL ? undefined : "standalone",
};

export default nextConfig;
