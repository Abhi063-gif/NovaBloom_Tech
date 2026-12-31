import type { NextConfig } from "next";

const isExport = process.env.NEXT_OUTPUT === "export";

// Next injects small inline scripts and styles, so 'unsafe-inline' is needed; dev also needs eval for hot reload.
const csp = [
  "default-src 'self'", `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`, "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'self'", "frame-ancestors 'self'", "base-uri 'self'", "form-action 'self'", "object-src 'none'",
].join("; ");

const config: NextConfig = {
  poweredByHeader: false,
  ...(isExport ? { output: "export", trailingSlash: true } : {}),
  images: isExport
    ? { loader: "custom", loaderFile: "./src/lib/imageLoader.ts", deviceSizes: [640, 828, 1080, 1536], imageSizes: [384] }
    : { formats: ["image/avif", "image/webp"], qualities: [90] },
  ...(!isExport
    ? {
        async rewrites() {
          return [{ source: "/api/:path*", destination: `${process.env.API_URL ?? "http://localhost:4000"}/api/:path*` }];
        },
        async headers() {
          return [{
            source: "/:path*",
            headers: [
              { key: "X-Content-Type-Options", value: "nosniff" },
              { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
              { key: "X-Frame-Options", value: "SAMEORIGIN" },
              { key: "Content-Security-Policy", value: csp },
              { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
              { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
              { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
            ],
          }];
        },
      }
    : {}),
};
export default config;
