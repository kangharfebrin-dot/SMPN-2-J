import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { StatusTransitionSchema } from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("pages.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.page.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Halaman tidak ditemukan.", 404);

    const parsed = StatusTransitionSchema.parse(await request.json());
    const check = validateStatusTransition({
      module: "pages",
      from: existing.status as ContentStatusValue,
      to: parsed.status,
      userPermissions: guard.session.user.permissions,
    });
    if (!check.allowed) return errorResponse(check.reason, 403);

    const updated = await prisma.page.update({
      where: { id },
      data: {
        status: parsed.status,
        reviewNotes:
          parsed.reviewNotes !== undefined ? parsed.reviewNotes : existing.reviewNotes,
        ...(parsed.status === "approved"
          ? { approvedById: guard.session.user.id }
          : {}),
        ...(parsed.status === "published"
          ? { publishedAt: existing.publishedAt ?? new Date() }
          : {}),
        ...(parsed.status === "scheduled" && parsed.scheduledFor
          ? { scheduledFor: new Date(parsed.scheduledFor) }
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
      changeSummary: `Status halaman berubah dari ${existing.status} ke ${updated.status}`,
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: `page.status.${updated.status}`,
      entityType: "page",
      entityId: id,
      summary: `Mengubah status halaman "${updated.title}" ke ${updated.status}.`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.pages.transition");
  }
}
