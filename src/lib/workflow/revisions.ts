import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export async function recordContentRevision(params: {
  entityType: "news" | "page" | "announcement" | "ppdb";
  entityId: string;
  snapshot: Record<string, unknown>;
  changeSummary?: string;
  createdById?: string | null;
}): Promise<number> {
  const latest = await prisma.contentRevision.findFirst({
    where: { entityType: params.entityType, entityId: params.entityId },
    orderBy: { version: "desc" },
    select: { version: true },
  });

  const nextVersion = (latest?.version ?? 0) + 1;

  await prisma.contentRevision.create({
    data: {
      entityType: params.entityType,
      entityId: params.entityId,
      version: nextVersion,
      snapshot: params.snapshot as Prisma.InputJsonValue,
      changeSummary: params.changeSummary ?? null,
      createdById: params.createdById ?? null,
    },
  });

  return nextVersion;
}

export async function listContentRevisions(
  entityType: "news" | "page" | "announcement" | "ppdb",
  entityId: string,
) {
  return prisma.contentRevision.findMany({
    where: { entityType, entityId },
    orderBy: { version: "desc" },
    take: 30,
    include: {
      createdBy: {
        select: { id: true, name: true, email: true },
      },
    },
  });
}
