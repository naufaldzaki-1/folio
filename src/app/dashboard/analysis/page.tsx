import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AnalysisWorkspace } from "@/components/analysis/AnalysisWorkspace";

export default async function Page() {
  const state = await session();
  if (state.status === "unreachable") return null;
  if (state.status !== "ok") return <AnalysisWorkspace />;

  const historyCount = await prisma.careerAnalysis.count({
    where: { userId: state.user.id },
  });

  return <AnalysisWorkspace initialHistoryCount={historyCount} />;
}
