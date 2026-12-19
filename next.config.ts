import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["better-sqlite3", "sharp"],
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
};

export default nextConfig;
