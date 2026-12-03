import { PrismaClient } from "@prisma/client";

// The transaction pooler (:6543) multiplexes many client connections onto few
// server ones, so raising connection_limit from 1 to 10 lets parallel queries
// (auth + catalog + history) run concurrently instead of queuing one by one.
const raisePoolLimit = (url?: string) =>
  url && url.includes("connection_limit=1") ? url.replace("connection_limit=1", "connection_limit=10") : url;

const runtimeUrl = raisePoolLimit(process.env.DATABASE_URL);
if (runtimeUrl && runtimeUrl !== process.env.DATABASE_URL) {
  process.env.DATABASE_URL = runtimeUrl;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(runtimeUrl ? { datasources: { db: { url: runtimeUrl } } } : undefined);

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
