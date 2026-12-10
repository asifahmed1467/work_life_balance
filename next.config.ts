import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets a production build run without clobbering the dev server's output.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
