import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: `next build` writes plain HTML, CSS and JS to `out/`, which
  // Spacefast hosts as a static site with no server runtime (docs/deployment.md).
  output: "export",
  images: {
    // A static export has no image optimizer, so images are served as they are.
    unoptimized: true,
  },
};

export default nextConfig;
