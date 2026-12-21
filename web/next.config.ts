import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Token kurir ada di URL: jangan bocorkan lewat header Referer ke situs lain (Google Maps, dsb.)
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};

export default nextConfig;
