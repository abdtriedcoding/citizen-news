import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    // The 2022 app shipped every category as its own page (including the
    // misspelled /buisness). Keep those URLs working forever.
    const categories = [
      "general",
      "business",
      "entertainment",
      "health",
      "science",
      "sports",
      "technology",
    ];
    return [
      { source: "/buisness", destination: "/?category=business", permanent: true },
      ...categories
        .filter((c) => c !== "general")
        .map((c) => ({
          source: `/${c}`,
          destination: `/?category=${c}`,
          permanent: false,
        })),
      { source: "/home", destination: "/", permanent: false },
    ];
  },
  images: {
    // Wire/publisher images are hot-linked at unpredictable sizes and hosts;
    // the optimizer frequently times out on them (504s), while the browser
    // loads them directly and our onError fallback covers failures.
    unoptimized: true,
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
