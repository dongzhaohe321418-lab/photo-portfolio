import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    deviceSizes: [640, 1080, 1920, 2560],
  },
};

export default nextConfig;
