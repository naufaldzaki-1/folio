import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep Node-only binary/parser packages out of server/dev bundler tracing so
  // route compilation stays fast and pdfkit can read its .afm font metrics.
  serverExternalPackages: ["pdfkit", "pdf-parse", "mammoth", "bcryptjs"],
  // Ensure Vercel serverless bundles include pdfkit's built-in .afm font data
  // when Windows/Linux system TTF fonts are not present in the container.
  outputFileTracingIncludes: {
    "/api/cv-documents/[id]/export": ["./node_modules/pdfkit/js/data/**/*"],
  },
};
export default nextConfig;
