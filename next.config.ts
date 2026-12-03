import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keep Node-only binary/parser packages out of server/dev bundler tracing so
  // route compilation stays fast and pdfkit can read its .afm font metrics.
  serverExternalPackages: ["pdfkit", "pdf-parse", "mammoth", "bcryptjs"],
};
export default nextConfig;
