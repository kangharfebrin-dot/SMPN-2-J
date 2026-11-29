import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AchievementPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.achievement.findUnique({ where: { id } });
    if (!existing) return errorResponse("Data prestasi tidak ditemukan.", 404);

    const parsed = AchievementPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.achievement.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.level !== undefined ? { level: parsed.level } : {}),
        ...(parsed.year !== undefined ? { year: parsed.year } : {}),
        ...(parsed.achievedAt !== undefined
          ? { achievedAt: parsed.achievedAt ? new Date(parsed.achievedAt) : null }
          : {}),
        ...(parsed.awardResult !== undefined ? { awardResult: parsed.awardResult } : {}),
        ...(parsed.recipientDisplay !== undefined
          ? { recipientDisplay: parsed.recipientDisplay }
          : {}),
        ...(parsed.description !== undefined ? { description: parsed.description } : {}),
        ...(parsed.evidenceNote !== undefined ? { evidenceNote: parsed.evidenceNote } : {}),
        ...(parsed.mediaId !== undefined ? { mediaId: parsed.mediaId } : {}),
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
      action: "achievement.updated",
      entityType: "achievement",
      entityId: id,
      summary: `Memperbarui prestasi "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.achievements.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "achievements.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.achievement.findUnique({ where: { id } });
    if (!existing) return errorResponse("Data prestasi tidak ditemukan.", 404);

    await prisma.achievement.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "achievement.deleted",
      entityType: "achievement",
      entityId: id,
      summary: `Menghapus prestasi "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.achievements.delete");
  }
}
