import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AccountSettings } from "@/components/settings/AccountSettings";

export default async function Page() {
  const state = await session();
  if (state.status === "unreachable") return null;
  if (state.status !== "ok") return <AccountSettings />;

  const [analyses, roadmaps, documents] = await Promise.all([
    prisma.careerAnalysis.count({ where: { userId: state.user.id } }),
    prisma.roadmap.count({ where: { userId: state.user.id } }),
    prisma.cvDocument.count({ where: { userId: state.user.id } }),
  ]);

  return (
    <AccountSettings
      initial={{
        user: {
          name: state.user.name,
          email: state.user.email,
          createdAt: state.user.createdAt.toISOString(),
        },
        counts: { analyses, roadmaps, documents },
      }}
    />
  );
}
