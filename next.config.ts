import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  serverExternalPackages: ["@prisma/client", "prisma"],
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion", "sonner"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dpjlbaivnrxrbxsaffhg.supabase.co", // ← exact hostname from your URL
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;