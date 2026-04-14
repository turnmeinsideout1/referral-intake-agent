/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // pdf-parse runs a test during module init which breaks webpack bundling.
    // Loading it natively in Node.js at runtime avoids this.
    serverComponentsExternalPackages: ["pdf-parse"],
  },
};

export default nextConfig;
