import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow dev server access from LAN (coworking WiFi) and Tailscale
  allowedDevOrigins: ["192.168.2.160", "100.99.41.2", "localhost"],
  experimental: {
    // Allow larger request bodies (PDF base64 can exceed default 1MB limit)
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
};

export default nextConfig;
