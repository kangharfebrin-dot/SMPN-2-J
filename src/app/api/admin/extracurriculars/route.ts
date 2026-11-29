import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ExtracurricularPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const items = await prisma.extracurricular.findMany({
      orderBy: { name: "asc" },
      include: { coverMedia: { select: { id: true, altText: true } } },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const parsed = ExtracurricularPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.name, async (c) => {
      const found = await prisma.extracurricular.findUnique({
        where: { slug: c },
        select: { id: true },
      });
      return Boolean(found);
    });

    const created = await prisma.extracurricular.create({
      data: {
        ...parsed,
        slug,
        coachName: parsed.coachName ?? null,
        schedule: parsed.schedule ?? null,
        location: parsed.location ?? null,
        coverMediaId: parsed.coverMediaId ?? null,
        authorId: guard.session.user.id,
        ...(parsed.status === "published"
          ? { approvedById: guard.session.user.id, publishedAt: new Date() }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "extracurricular.created",
      entityType: "extracurricular",
      entityId: created.id,
      summary: `Menambahkan ekstrakurikuler "${created.name}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.create");
  }
}
