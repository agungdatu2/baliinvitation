/** @type {import('next').NextConfig} */
// Header keamanan — sekaligus menutup informasi yang membantu fingerprinting stack.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const nextConfig = {
  // Hilangkan header "X-Powered-By: Next.js".
  poweredByHeader: false,
  // Jangan pernah publikasikan source map ke browser.
  productionBrowserSourceMaps: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }, // batasi ke domain CDN kamu di produksi
    ],
  },
  // Chromium + puppeteer dipakai route generator screenshot sosmed — harus
  // dibiarkan sebagai package eksternal (tidak di-bundle webpack) karena
  // berisi binary & loader dinamis.
  experimental: {
    serverComponentsExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
    // File biner Chromium dibaca lewat path dinamis, jadi tidak terdeteksi
    // otomatis oleh file tracing Vercel — harus disertakan manual ke fungsi ini.
    outputFileTracingIncludes: {
      "/api/social/screens": ["./node_modules/@sparticuz/chromium/bin/**"],
    },
  },
};
module.exports = nextConfig;
