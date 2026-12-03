import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AnalysisWorkspace } from "@/components/analysis/AnalysisWorkspace";

export default async function Page() {
  const state = await session();
  if (state.status === "unreachable") return null;
  if (state.status !== "ok") return <AnalysisWorkspace />;

  const analyses = await prisma.careerAnalysis.findMany({
    where: { userId: state.user.id },
    select: {
      id: true,
      status: true,
      createdAt: true,
      uploadedFile: { select: { originalFilename: true } },
      recommendations: {
        select: { matchScore: true, jobPosition: { select: { title: true } } },
        orderBy: { rank: "asc" },
        take: 1,
      },
    },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <AnalysisWorkspace
      initialHistory={analyses.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }))}
    />
  );
}
