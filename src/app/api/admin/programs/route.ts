import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { ProgramPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("programs.manage");
    if (!guard.ok) return guard.response;

    const items = await prisma.program.findMany({
      orderBy: { updatedAt: "desc" },
      include: { coverMedia: { select: { id: true, altText: true } } },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.programs.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const parsed = ProgramPayloadSchema.parse(await request.json());
    const slug = await ensureUniqueSlug(parsed.slug || parsed.name, async (c) => {
      const found = await prisma.program.findUnique({ where: { slug: c }, select: { id: true } });
      return Boolean(found);
    });

    const created = await prisma.program.create({
      data: {
        name: parsed.name,
        slug,
        category: parsed.category,
        summary: parsed.summary,
        descriptionHtml: sanitizeRichHtml(parsed.descriptionHtml),
        coverMediaId: parsed.coverMediaId ?? null,
        scheduleInfo: parsed.scheduleInfo ?? null,
        isFeatured: parsed.isFeatured,
        status: parsed.status,
        authorId: guard.session.user.id,
        ...(parsed.status === "published"
          ? { approvedById: guard.session.user.id, publishedAt: new Date() }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "program.created",
      entityType: "program",
      entityId: created.id,
      summary: `Menambahkan program sekolah "${created.name}".`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.programs.create");
  }
}
