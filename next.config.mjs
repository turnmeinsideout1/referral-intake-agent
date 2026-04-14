/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf-parse depends on pdfjs-dist which uses Object.defineProperty in ways
  // that are incompatible with webpack's module system. Running it natively
  // in Node.js (instead of bundling it) resolves the crash.
  // (Next.js 14 uses experimental.serverComponentsExternalPackages)
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "pdfjs-dist"],
  },
};

export default nextConfig;
