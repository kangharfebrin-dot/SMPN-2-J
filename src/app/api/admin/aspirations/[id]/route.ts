import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AspirationUpdateSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "aspirations.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.aspiration.findUnique({ where: { id } });
    if (!existing) return errorResponse("Aspirasi tidak ditemukan.", 404);

    const parsed = AspirationUpdateSchema.parse(await request.json());
    const now = new Date();

    const updated = await prisma.aspiration.update({
      where: { id },
      data: {
        status: parsed.status,
        internalNotes:
          parsed.internalNotes !== undefined
            ? parsed.internalNotes
            : existing.internalNotes,
        handledById: guard.session.user.id,
        ...(parsed.status === "responded" && !existing.respondedAt
          ? { respondedAt: now }
          : {}),
        ...(parsed.anonymize
          ? {
              senderName: null,
              senderContact: null,
              anonymizedAt: now,
            }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: parsed.anonymize ? "aspiration.anonymized" : "aspiration.updated",
      entityType: "aspiration",
      entityId: id,
      summary: `Memperbarui aspirasi ${existing.trackingCode} (status: ${updated.status}).`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.aspirations.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "aspirations.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.aspiration.findUnique({ where: { id } });
    if (!existing) return errorResponse("Aspirasi tidak ditemukan.", 404);

    await prisma.aspiration.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "aspiration.deleted",
      entityType: "aspiration",
      entityId: id,
      summary: `Menghapus aspirasi ${existing.trackingCode} sesuai kebijakan retensi.`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.aspirations.delete");
  }
}
