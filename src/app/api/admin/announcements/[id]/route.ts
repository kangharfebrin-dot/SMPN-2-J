import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { hasPermission } from "@/lib/auth/permissions";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AnnouncementPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("announcements.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.announcement.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Pengumuman tidak ditemukan.", 404);

    const canManage = hasPermission(guard.session.user.permissions, "announcements.manage");
    const isOwnDraft =
      existing.authorId === guard.session.user.id &&
      (existing.status === "draft" || existing.status === "revision_required");

    if (!canManage && !isOwnDraft) {
      return errorResponse("Tidak memiliki izin mengubah pengumuman ini.", 403);
    }

    const parsed = AnnouncementPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.announcement.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.priority !== undefined ? { priority: parsed.priority } : {}),
        ...(parsed.summary !== undefined ? { summary: parsed.summary } : {}),
        ...(parsed.bodyHtml !== undefined
          ? { bodyHtml: sanitizeRichHtml(parsed.bodyHtml) }
          : {}),
        ...(parsed.startsAt !== undefined
          ? { startsAt: parsed.startsAt ? new Date(parsed.startsAt) : null }
          : {}),
        ...(parsed.expiresAt !== undefined
          ? { expiresAt: parsed.expiresAt ? new Date(parsed.expiresAt) : null }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "announcement.updated",
      entityType: "announcement",
      entityId: id,
      summary: `Memperbarui pengumuman "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.announcements.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "announcements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.announcement.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Pengumuman tidak ditemukan.", 404);

    await prisma.announcement.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "announcement.deleted",
      entityType: "announcement",
      entityId: id,
      summary: `Menghapus pengumuman "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.announcements.delete");
  }
}
