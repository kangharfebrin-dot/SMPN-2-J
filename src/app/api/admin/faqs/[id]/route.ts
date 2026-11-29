import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { FaqPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.faq.findUnique({ where: { id } });
    if (!existing) return errorResponse("FAQ tidak ditemukan.", 404);

    const parsed = FaqPayloadSchema.partial().parse(await request.json());
    const updated = await prisma.faq.update({
      where: { id },
      data: {
        ...(parsed.question !== undefined ? { question: parsed.question } : {}),
        ...(parsed.answerHtml !== undefined
          ? { answerHtml: sanitizeRichHtml(parsed.answerHtml) }
          : {}),
        ...(parsed.category !== undefined ? { category: parsed.category } : {}),
        ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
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
      action: "faq.updated",
      entityType: "faq",
      entityId: id,
      summary: `Memperbarui FAQ "${updated.question}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.faqs.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "faq.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.faq.findUnique({ where: { id } });
    if (!existing) return errorResponse("FAQ tidak ditemukan.", 404);

    await prisma.faq.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "faq.deleted",
      entityType: "faq",
      entityId: id,
      summary: `Menghapus FAQ "${existing.question}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.faqs.delete");
  }
}
