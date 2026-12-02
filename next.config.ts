import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Sin el indicador de dev para que la vista local coincida con la preview oficial.
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
