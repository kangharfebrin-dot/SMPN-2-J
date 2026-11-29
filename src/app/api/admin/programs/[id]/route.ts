import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { ProgramPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.program.findUnique({ where: { id } });
    if (!existing) return errorResponse("Program tidak ditemukan.", 404);

    const parsed = ProgramPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.program.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.summary !== undefined ? { summary: parsed.summary } : {}),
        ...(parsed.descriptionHtml !== undefined
          ? { descriptionHtml: sanitizeRichHtml(parsed.descriptionHtml) }
          : {}),
        ...(parsed.coverMediaId !== undefined ? { coverMediaId: parsed.coverMediaId } : {}),
        ...(parsed.scheduleInfo !== undefined ? { scheduleInfo: parsed.scheduleInfo } : {}),
        ...(parsed.isFeatured !== undefined ? { isFeatured: parsed.isFeatured } : {}),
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
      action: "program.updated",
      entityType: "program",
      entityId: id,
      summary: `Memperbarui program "${updated.name}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.programs.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "programs.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.program.findUnique({ where: { id } });
    if (!existing) return errorResponse("Program tidak ditemukan.", 404);

    await prisma.program.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "program.deleted",
      entityType: "program",
      entityId: id,
      summary: `Menghapus program "${existing.name}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.programs.delete");
  }
}
