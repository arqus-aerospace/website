import type { NextConfig } from "next";

// Set when serving from a sub-path, e.g. "/website" on <org>.github.io/website.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Lets a second dev server run beside the first without sharing its build
  // folder (NEXT_DIST_DIR=.next/preview). Unset, this is the usual ".next".
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
