import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@libsql/client", "libsql", "sharp"],
  poweredByHeader: false,
  experimental: { serverActions: { bodySizeLimit: "10mb" } },
};

export default nextConfig;
