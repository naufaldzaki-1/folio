import { redirect } from "next/navigation";
import { AnalysisHistoryList } from "@/components/analysis/AnalysisHistoryList";
import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AnalysisHistoryPage() {
  const state = await session();
  if (state.status === "anonymous") redirect("/login");
  if (state.status === "unreachable") return null;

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
    take: 50,
  });

  return (
    <AnalysisHistoryList
      initialHistory={analyses.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }))}
    />
  );
}
