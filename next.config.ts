import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep Node-only binary/parser packages out of server/dev bundler tracing so
  // route compilation stays fast and pdfkit can read its font metrics.
  serverExternalPackages: ["pdfkit", "pdf-parse", "mammoth", "bcryptjs"],
  // pdfkit v0.21 stores built-in AFM metrics in js/standard-fonts and ICC profile
  // in js/data; include both so Vercel serverless Linux containers always have them.
  outputFileTracingIncludes: {
    "/api/cv-documents/[id]/export": [
      "./node_modules/pdfkit/js/data/**/*",
      "./node_modules/pdfkit/js/standard-fonts/**/*",
    ],
    "/api/cv-documents/**/*": [
      "./node_modules/pdfkit/js/data/**/*",
      "./node_modules/pdfkit/js/standard-fonts/**/*",
    ],
  },
};
export default nextConfig;
