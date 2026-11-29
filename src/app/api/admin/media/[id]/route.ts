import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { recordAuditLog } from "@/lib/audit/audit-log";

const UpdateMediaSchema = z.object({
  altText: z.string().trim().min(2).max(240).optional(),
  caption: z.string().trim().max(300).nullable().optional(),
  category: z.string().trim().min(2).max(60).optional(),
  visibility: z.enum(["public", "private"]).optional(),
  consentVerified: z.boolean().optional(),
  consentNote: z.string().trim().max(300).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "media.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const body = await request.json();
    const data = UpdateMediaSchema.parse(body);

    const existing = await prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return errorResponse("Media tidak ditemukan.", 404);
    }

    const updated = await prisma.mediaAsset.update({
      where: { id },
      data,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "media.updated",
      entityType: "media",
      entityId: id,
      summary: `Memperbarui metadata/izin media "${updated.originalName}" (visibility: ${updated.visibility}, consent: ${updated.consentVerified}).`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.media.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "media.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return errorResponse("Media tidak ditemukan.", 404);
    }

    await prisma.mediaAsset.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        visibility: "private",
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "media.deleted",
      entityType: "media",
      entityId: id,
      summary: `Menghapus (soft-delete) media "${existing.originalName}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.media.delete");
  }
}
