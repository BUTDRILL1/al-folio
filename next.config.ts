import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // `search` omitted => any query string (e.g. ?v=N cache-buster) is allowed.
    localPatterns: [{ pathname: "/**" }],
    qualities: [75, 90],
  },
};

export default nextConfig;
