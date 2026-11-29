import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { DocumentPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({ where: { id } });
    if (!existing) return errorResponse("Dokumen tidak ditemukan.", 404);

    const parsed = DocumentPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.document.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.mediaId !== undefined ? { mediaId: parsed.mediaId } : {}),
        ...(parsed.isPublic !== undefined ? { isPublic: parsed.isPublic } : {}),
        ...(parsed.status !== undefined
          ? {
              status: parsed.status,
              ...(parsed.status === "published" && !existing.publishedAt
                ? { publishedAt: new Date(), approvedById: guard.session.user.id }
                : {}),
            }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "document.updated",
      entityType: "document",
      entityId: id,
      summary: `Memperbarui dokumen "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.documents.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "documents.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.document.findUnique({ where: { id } });
    if (!existing) return errorResponse("Dokumen tidak ditemukan.", 404);

    await prisma.document.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "document.deleted",
      entityType: "document",
      entityId: id,
      summary: `Menghapus dokumen "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.documents.delete");
  }
}
