import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.1.9", "100.127.223.45", "*.local"],
  images: {
    // `search` omitted => any query string (e.g. ?v=N cache-buster) is allowed.
    localPatterns: [{ pathname: "/**" }],
    qualities: [75, 90],
  },
};

export default nextConfig;
