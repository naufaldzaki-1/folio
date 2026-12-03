import { session } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CvBuilderWorkspace } from "@/components/cv/CvBuilderWorkspace";

export default async function Page() {
  const state = await session();
  if (state.status === "unreachable") return null;
  if (state.status !== "ok") return <CvBuilderWorkspace />;

  const [templates, documents, analyses] = await Promise.all([
    prisma.cvTemplate.findMany({
      where: { isActive: true },
      select: { id: true, name: true, description: true, templateConfigJson: true },
      orderBy: { name: "asc" },
    }),
    prisma.cvDocument.findMany({
      where: { userId: state.user.id },
      select: {
        id: true,
        title: true,
        status: true,
        updatedAt: true,
        generatedFileKey: true,
        template: { select: { name: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 30,
    }),
    prisma.careerAnalysis.findMany({
      where: { userId: state.user.id, status: "completed" },
      select: { id: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  return (
    <CvBuilderWorkspace
      initial={{
        templates: templates.map((t) => ({
          ...t,
          templateConfigJson: (t.templateConfigJson ?? {}) as { accent?: string },
        })),
        documents: documents.map((d) => ({ ...d, updatedAt: d.updatedAt.toISOString() })),
        analyses: analyses.map((a) => ({ id: a.id, createdAt: a.createdAt.toISOString() })),
      }}
    />
  );
}
