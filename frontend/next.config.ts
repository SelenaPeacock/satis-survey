import type { NextConfig } from "next";

const repoBasePath = process.env.BASE_PATH || process.env.NEXT_PUBLIC_BASE_PATH || "";

// Next.js configuration for static export
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  ...(repoBasePath ? { basePath: repoBasePath } : {}),
  ...(repoBasePath ? { assetPrefix: `${repoBasePath}/` } : {}),
  headers() {
    // Required by FHEVM (won't apply on static hosts like GitHub Pages)
    return Promise.resolve([
      {
        source: '/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
      {
        source: '/:path*.wasm',
        headers: [
          { key: 'Content-Type', value: 'application/wasm' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ]);
  },
};

export default nextConfig;


