import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { ExtracurricularPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.extracurricular.findUnique({ where: { id } });
    if (!existing) return errorResponse("Ekstrakurikuler tidak ditemukan.", 404);

    const parsed = ExtracurricularPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.extracurricular.update({
      where: { id },
      data: {
        ...parsed,
        ...(parsed.status === "published" && !existing.publishedAt
          ? { publishedAt: new Date(), approvedById: guard.session.user.id }
          : {}),
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "extracurricular.updated",
      entityType: "extracurricular",
      entityId: id,
      summary: `Memperbarui ekstrakurikuler "${updated.name}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "extracurriculars.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.extracurricular.findUnique({ where: { id } });
    if (!existing) return errorResponse("Ekstrakurikuler tidak ditemukan.", 404);

    await prisma.extracurricular.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "extracurricular.deleted",
      entityType: "extracurricular",
      entityId: id,
      summary: `Menghapus ekstrakurikuler "${existing.name}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.extracurriculars.delete");
  }
}
