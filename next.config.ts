import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
let supabaseHostname: string | undefined;

if (supabaseUrl) {
  try {
    supabaseHostname = new URL(supabaseUrl).hostname;
  } catch {
    supabaseHostname = undefined;
  }
}

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Allow NAT64-translated IPv6 addresses (e.g. 64:ff9b::/96) during local dev;
    // remotePatterns strictly locks allowed origins to the configured Supabase bucket.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    remotePatterns: supabaseHostname
      ? [
          {
            protocol: "https",
            hostname: supabaseHostname,
            pathname: "/storage/v1/object/public/portfolio-media/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
