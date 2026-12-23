import type { NextConfig } from "next";

// GitHub Pages serves the site from /photo-portfolio; `npm run deploy` sets this.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
};

export default nextConfig;
