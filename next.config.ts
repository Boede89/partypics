import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Handy und PC öffnen die App über die LAN-Adresse, nicht über localhost.
  allowedDevOrigins: ["192.168.10.50", "127.0.0.1"],
  serverExternalPackages: ["sharp", "archiver"],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
      allowedOrigins: ["192.168.10.50:3000", "127.0.0.1:3000"],
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
