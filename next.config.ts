import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "src/sw.ts",
  swDest: "public/sw.js",
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {},
  allowedDevOrigins: ["127.0.0.1"],
  outputFileTracingIncludes: {
    "/*": ["./content/**/*"],
    "/**/*": ["./content/**/*"],
    "/api/diary-assets/[date]/[name]": ["./content/diary/assets/**/*"],
  },
};

export default withSerwist(nextConfig);
