/** @type {import('next').NextConfig} */
import config from "./config.js";

// Security headers for every response.
const securityHeaders = [
  // don't let other sites frame the store/admin (clickjacking)
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig = {
  poweredByHeader: false,

  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },

  // Only values that are safe to ship to the browser belong here — anything
  // listed is inlined into client JavaScript wherever it's referenced.
  // Server secrets (DB_URI, NEXTAUTH_SECRET, CLOUDINARY_API_SECRET, …) are
  // read from process.env at runtime instead.
  env: {
    API: config.API, // public base URL of this site's API
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // the admin service worker must always be revalidated so updates ship
      { source: "/admin-sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },

  reactCompiler: true,
};

export default nextConfig;
