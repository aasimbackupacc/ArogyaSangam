import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL || 'http://52.66.159.56:3001'}/:path*`
      }
    ]
  }
};

export default nextConfig;
