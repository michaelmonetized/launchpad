import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Linting runs in ~0.2s via `bun run lint` (oxlint) and `bun run check`;
    // skip redundant 15-54s FlatCompat ESLint pass during `next build`.
    ignoreDuringBuilds: true,
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
