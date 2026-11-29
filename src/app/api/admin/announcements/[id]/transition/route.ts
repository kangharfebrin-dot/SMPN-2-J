import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { StatusTransitionSchema } from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.announcement.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Pengumuman tidak ditemukan.", 404);

    const parsed = StatusTransitionSchema.parse(await request.json());
    const check = validateStatusTransition({
      module: "announcements",
      from: existing.status as ContentStatusValue,
      to: parsed.status,
      userPermissions: guard.session.user.permissions,
    });
    if (!check.allowed) return errorResponse(check.reason, 403);

    const updated = await prisma.announcement.update({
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
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: `announcement.status.${updated.status}`,
      entityType: "announcement",
      entityId: id,
      summary: `Mengubah status pengumuman "${updated.title}" ke ${updated.status}.`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.announcements.transition");
  }
}
