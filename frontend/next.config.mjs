/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  // Keep development artifacts separate from production builds so a running
  // dev server cannot read a partially-written production cache.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
