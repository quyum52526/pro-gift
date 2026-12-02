import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Top-level since Next 16; required by the "use cache" catalogue reads.
  cacheComponents: true,
  experimental: {
    // Still under `experimental` in Next 16. One image per upload action: 4 MB file + multipart overhead.
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  async redirects() {
    return [
      {
        source: "/blog/year-end-new-year",
        destination: "/blog/year-end-new-year-corporate-gift-ideas-bangladesh",
        // Explicit 301 (`permanent: true` would emit 308).
        statusCode: 301,
      },
      {
        // Duplicate diary, hidden from the storefront (HIDDEN_PRODUCT_SLUGS in src/data/products.ts).
        source: "/products/executive-leather-diary-02",
        destination: "/products/executive-leather-diary",
        statusCode: 301,
      },
    ];
  },
  images: {
    // Supabase Storage public buckets (product images uploaded from /admin).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "nxqmgcekrtgzgykwftty.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
