import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { hasPermission } from "@/lib/auth/permissions";
import { NewsPayloadSchema } from "@/lib/validation/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { listContentRevisions, recordContentRevision } from "@/lib/workflow/revisions";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const item = await prisma.news.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        coverMedia: true,
        supportingMedia: { orderBy: { sortOrder: "asc" }, include: { media: true } },
      },
    });
    if (!item) {
      return errorResponse("Berita tidak ditemukan.", 404);
    }

    const revisions = await listContentRevisions("news", id);
    return okResponse({ item, revisions });
  } catch (err) {
    return handleApiError(err, "admin.news.detail");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.news.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return errorResponse("Berita tidak ditemukan.", 404);
    }

    const perms = guard.session.user.permissions;
    const canEditAny = hasPermission(perms, "news.edit_any");
    const canEditOwn =
      hasPermission(perms, "news.edit_own") &&
      existing.authorId === guard.session.user.id &&
      (existing.status === "draft" || existing.status === "revision_required");

    if (!canEditAny && !canEditOwn) {
      return errorResponse(
        "Anda tidak memiliki izin mengubah berita ini pada status saat ini.",
        403,
      );
    }

    const body = await request.json();
    const parsed = NewsPayloadSchema.partial().parse(body);

    let nextSlug = existing.slug;
    if (parsed.slug && parsed.slug !== existing.slug) {
      nextSlug = await ensureUniqueSlug(parsed.slug, async (c) => {
        const found = await prisma.news.findFirst({
          where: { slug: c, id: { not: id } },
          select: { id: true },
        });
        return Boolean(found);
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (nextSlug !== existing.slug && existing.status === "published") {
        await tx.slugRedirect.upsert({
          where: {
            entityType_oldSlug: { entityType: "news", oldSlug: existing.slug },
          },
          create: { entityType: "news", oldSlug: existing.slug, newSlug: nextSlug },
          update: { newSlug: nextSlug },
        });
      }

      const item = await tx.news.update({
        where: { id },
        data: {
          ...(parsed.title !== undefined ? { title: parsed.title } : {}),
          ...(nextSlug !== existing.slug ? { slug: nextSlug } : {}),
          ...(parsed.excerpt !== undefined ? { excerpt: parsed.excerpt } : {}),
          ...(parsed.bodyHtml !== undefined
            ? { bodyHtml: sanitizeRichHtml(parsed.bodyHtml) }
            : {}),
          ...(parsed.categoryId !== undefined ? { categoryId: parsed.categoryId } : {}),
          ...(parsed.coverMediaId !== undefined ? { coverMediaId: parsed.coverMediaId } : {}),
          ...(parsed.authorDisplayName !== undefined
            ? { authorDisplayName: parsed.authorDisplayName }
            : {}),
          ...(parsed.isFeatured !== undefined ? { isFeatured: parsed.isFeatured } : {}),
          ...(parsed.seoTitle !== undefined ? { seoTitle: parsed.seoTitle } : {}),
          ...(parsed.seoDescription !== undefined
            ? { seoDescription: parsed.seoDescription }
            : {}),
        },
      });

      if (parsed.supportingMediaIds) {
        await tx.newsMedia.deleteMany({ where: { newsId: id } });
        if (parsed.supportingMediaIds.length > 0) {
          await tx.newsMedia.createMany({
            data: parsed.supportingMediaIds.map((mediaId, index) => ({
              newsId: id,
              mediaId,
              sortOrder: index,
            })),
          });
        }
      }

      return item;
    });

    await recordContentRevision({
      entityType: "news",
      entityId: id,
      snapshot: {
        title: updated.title,
        slug: updated.slug,
        excerpt: updated.excerpt,
        bodyHtml: updated.bodyHtml,
        status: updated.status,
      },
      changeSummary: "Memperbarui konten berita",
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "news.updated",
      entityType: "news",
      entityId: id,
      summary: `Memperbarui berita "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "news.delete");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.news.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return errorResponse("Berita tidak ditemukan.", 404);
    }

    await prisma.news.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "news.deleted",
      entityType: "news",
      entityId: id,
      summary: `Menghapus berita "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.news.delete");
  }
}
