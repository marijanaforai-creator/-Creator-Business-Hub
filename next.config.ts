import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/app/hub-frame": ["./legacy/creator-business-hub.html"],
  },
};

export default nextConfig;
