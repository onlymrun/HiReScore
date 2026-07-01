import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Proxy /api/scoring/* to the FastAPI scoring backend
  async rewrites() {
    return [
      {
        source: "/api/scoring/:path*",
        destination: "http://127.0.0.1:8000/:path*",
      },
    ];
  },
};

export default nextConfig;