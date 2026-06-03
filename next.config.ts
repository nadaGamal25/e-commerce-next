import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow images from the Route API CDN
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ecommerce.routemisr.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.cloudinary.com",
        pathname: "/**",
      },
    ],
    // Blur placeholder quality
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes:  [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Strict mode for catching issues early
  reactStrictMode: true,

  // Faster builds
  typescript: {
    ignoreBuildErrors: false,
  },
  // eslint: {
  //   ignoreDuringBuilds: false,
  // },
};

export default nextConfig;