import type { NextConfig } from "next";

// One id per build, so a redeploy installs a fresh offline cache.
process.env.NEXT_PUBLIC_BUILD_ID ||= Date.now().toString(36);

const nextConfig: NextConfig = {
  // Lets a production build run without clobbering the dev server's output.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
