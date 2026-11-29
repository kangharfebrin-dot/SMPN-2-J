import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

const RestoreSchema = z.object({
  revisionId: z.string().uuid(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "news.edit_any");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const { revisionId } = RestoreSchema.parse(await request.json());

    const revision = await prisma.contentRevision.findFirst({
      where: { id: revisionId, entityType: "news", entityId: id },
    });
    if (!revision) {
      return errorResponse("Revisi tidak ditemukan.", 404);
    }

    const snap = revision.snapshot as Record<string, unknown>;
    const title = typeof snap.title === "string" ? snap.title : undefined;
    const excerpt = typeof snap.excerpt === "string" ? snap.excerpt : undefined;
    const bodyHtml = typeof snap.bodyHtml === "string" ? sanitizeRichHtml(snap.bodyHtml) : undefined;

    const updated = await prisma.news.update({
      where: { id },
      data: {
        ...(title ? { title } : {}),
        ...(excerpt ? { excerpt } : {}),
        ...(bodyHtml ? { bodyHtml } : {}),
      },
    });

    await recordContentRevision({
      entityType: "news",
      entityId: id,
      snapshot: {
        title: updated.title,
        slug: updated.slug,
        excerpt: updated.excerpt,
        bodyHtml: updated.bodyHtml,
        status: updated.status,
      },
      changeSummary: `Memulihkan konten dari versi v${revision.version}`,
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "news.revision_restored",
      entityType: "news",
      entityId: id,
      summary: `Memulihkan berita "${updated.title}" ke revisi v${revision.version}.`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.restore");
  }
}
