import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // tools/build_server.sh sets this to make a self-contained server folder for hosting.
  redirects: async () => [{ source: "/map", destination: "/ml", permanent: false }], // older journal entries link to /map
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  // Files the server reads while running, which the build can't see from the imports.
  outputFileTracingIncludes: { "/api/**": ["./content/lessons/*.json", "./lessons/_src/*.py"] },
  outputFileTracingExcludes: { "/**": ["./art/**", "./public/**", "./design/**", "./data/**", "./lessons/_src/{media,audio}/**", "./.env*"] },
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
