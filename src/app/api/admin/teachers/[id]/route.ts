import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { TeacherPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.teacherProfile.findUnique({ where: { id } });
    if (!existing) return errorResponse("Data guru/staf tidak ditemukan.", 404);

    const parsed = TeacherPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.teacherProfile.update({
      where: { id },
      data: {
        ...parsed,
        updatedById: guard.session.user.id,
      },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "teacher.updated",
      entityType: "teacher",
      entityId: id,
      summary: `Memperbarui profil guru/staf "${updated.fullName}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.teachers.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "teachers.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.teacherProfile.findUnique({ where: { id } });
    if (!existing) return errorResponse("Data guru/staf tidak ditemukan.", 404);

    await prisma.teacherProfile.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "teacher.deleted",
      entityType: "teacher",
      entityId: id,
      summary: `Menghapus profil guru/staf "${existing.fullName}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.teachers.delete");
  }
}
