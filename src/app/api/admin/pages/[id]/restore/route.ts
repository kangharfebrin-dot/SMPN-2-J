import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

const RestoreSchema = z.object({ revisionId: z.string().uuid() });

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.edit");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const { revisionId } = RestoreSchema.parse(await request.json());

    const revision = await prisma.contentRevision.findFirst({
      where: { id: revisionId, entityType: "page", entityId: id },
    });
    if (!revision) return errorResponse("Revisi tidak ditemukan.", 404);

    const snap = revision.snapshot as Record<string, unknown>;
    const updated = await prisma.page.update({
      where: { id },
      data: {
        ...(typeof snap.title === "string" ? { title: snap.title } : {}),
        ...(typeof snap.summary === "string" ? { summary: snap.summary } : {}),
        ...(typeof snap.bodyHtml === "string"
          ? { bodyHtml: sanitizeRichHtml(snap.bodyHtml) }
          : {}),
        updatedById: guard.session.user.id,
      },
    });

    await recordContentRevision({
      entityType: "page",
      entityId: id,
      snapshot: {
        title: updated.title,
        slug: updated.slug,
        summary: updated.summary,
        bodyHtml: updated.bodyHtml,
        status: updated.status,
      },
      changeSummary: `Memulihkan halaman ke versi v${revision.version}`,
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "page.revision_restored",
      entityType: "page",
      entityId: id,
      summary: `Memulihkan halaman "${updated.title}" ke versi v${revision.version}.`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.pages.restore");
  }
}
