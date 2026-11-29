import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { PagePayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { listContentRevisions, recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("pages.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const item = await prisma.page.findFirst({ where: { id, deletedAt: null } });
    if (!item) return errorResponse("Halaman tidak ditemukan.", 404);

    const revisions = await listContentRevisions("page", id);
    return okResponse({ item, revisions });
  } catch (err) {
    return handleApiError(err, "admin.pages.detail");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.edit");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.page.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Halaman tidak ditemukan.", 404);

    const parsed = PagePayloadSchema.partial().parse(await request.json());

    const updated = await prisma.page.update({
      where: { id },
      data: {
        ...(parsed.title !== undefined ? { title: parsed.title } : {}),
        ...(parsed.summary !== undefined ? { summary: parsed.summary } : {}),
        ...(parsed.bodyHtml !== undefined
          ? { bodyHtml: sanitizeRichHtml(parsed.bodyHtml) }
          : {}),
        ...(parsed.seoTitle !== undefined ? { seoTitle: parsed.seoTitle } : {}),
        ...(parsed.seoDescription !== undefined
          ? { seoDescription: parsed.seoDescription }
          : {}),
        updatedById: guard.session.user.id,
      },
    });

    await recordContentRevision({
      entityType: "page",
      entityId: id,
      snapshot: {
        title: updated.title,
        slug: updated.slug,
        summary: updated.summary,
        bodyHtml: updated.bodyHtml,
        status: updated.status,
      },
      changeSummary: "Memperbarui isi halaman",
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "page.updated",
      entityType: "page",
      entityId: id,
      summary: `Memperbarui halaman "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.pages.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "pages.delete");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.page.findFirst({ where: { id, deletedAt: null } });
    if (!existing) return errorResponse("Halaman tidak ditemukan.", 404);

    await prisma.page.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "page.deleted",
      entityType: "page",
      entityId: id,
      summary: `Menghapus halaman "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.pages.delete");
  }
}
