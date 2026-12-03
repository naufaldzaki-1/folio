import { PrismaClient } from "@prisma/client";

// Preserve connection_limit=1 on Supabase Transaction pooler (:6543) so parallel
// Promise.all queries share one multiplexed pool slot instead of opening multiple
// simultaneous handshakes that Supavisor can reject/drop, and set connect_timeout
// & pool_timeout to 20s to tolerate cold wake-ups or cross-region latency.
function tunePoolerUrl(url?: string): string | undefined {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    if (!parsed.searchParams.has("connect_timeout")) {
      parsed.searchParams.set("connect_timeout", "20");
    }
    if (!parsed.searchParams.has("pool_timeout")) {
      parsed.searchParams.set("pool_timeout", "20");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

const runtimeUrl = tunePoolerUrl(process.env.DATABASE_URL);
if (runtimeUrl && runtimeUrl !== process.env.DATABASE_URL) {
  process.env.DATABASE_URL = runtimeUrl;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(runtimeUrl ? { datasources: { db: { url: runtimeUrl } } } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
