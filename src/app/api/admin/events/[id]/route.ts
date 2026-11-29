import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { hasPermission } from "@/lib/auth/permissions";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { EventPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("events.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) return errorResponse("Agenda tidak ditemukan.", 404);

    const canManage = hasPermission(guard.session.user.permissions, "events.manage");
    const isOwnDraft =
      existing.authorId === guard.session.user.id &&
      (existing.status === "draft" || existing.status === "revision_required");

    if (!canManage && !isOwnDraft) {
      return errorResponse("Tidak memiliki izin mengubah agenda ini.", 403);
    }

    const parsed = EventPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.event.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.location !== undefined ? { location: parsed.location } : {}),
        ...(parsed.startAt !== undefined ? { startAt: new Date(parsed.startAt) } : {}),
        ...(parsed.endAt !== undefined
          ? { endAt: parsed.endAt ? new Date(parsed.endAt) : null }
          : {}),
        ...(parsed.isAllDay !== undefined ? { isAllDay: parsed.isAllDay } : {}),
        ...(parsed.eventStatus !== undefined ? { eventStatus: parsed.eventStatus } : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "event.updated",
      entityType: "event",
      entityId: id,
      summary: `Memperbarui agenda "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.events.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "events.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.event.findUnique({ where: { id } });
    if (!existing) return errorResponse("Agenda tidak ditemukan.", 404);

    await prisma.event.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "event.deleted",
      entityType: "event",
      entityId: id,
      summary: `Menghapus agenda "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.events.delete");
  }
}
