import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import {
  createNotificationsForRoles,
  createNotificationForUser,
  recordAuditLog,
} from "@/lib/audit/audit-log";
import {
  AuthorizationError,
  NotFoundError,
  ValidationError,
} from "@/lib/http/errors";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type { NewsPayloadSchema, StatusTransitionSchema } from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { listContentRevisions, recordContentRevision } from "@/lib/workflow/revisions";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { newsRepository } from "@/server/repositories/news.repository";

type NewsPayload = z.infer<typeof NewsPayloadSchema>;
type StatusTransitionPayload = z.infer<typeof StatusTransitionSchema>;

export async function listAdminNews(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 15);
  const status = searchParams.get("status")?.trim();
  const search = searchParams.get("search")?.trim();
  const categoryId = searchParams.get("categoryId")?.trim();

  const where: Prisma.NewsWhereInput = {
    deletedAt: null,
    ...(status ? { status: status as never } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { excerpt: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total, categories] = await newsRepository.findManyForAdmin({
    where,
    skip,
    take: limit,
  });

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    categories,
  };
}

export async function getAdminNewsDetail(id: string) {
  const item = await newsRepository.findActiveDetailById(id);
  if (!item) {
    throw new NotFoundError("Berita tidak ditemukan.");
  }

  const revisions = await listContentRevisions("news", id);
  return { item, revisions };
}

export async function createAdminNews(
  payload: NewsPayload,
  session: AuthenticatedSession,
) {
  const categoryExists = await newsRepository.findCategoryById(payload.categoryId);
  if (!categoryExists) {
    throw new ValidationError("Kategori berita tidak ditemukan.");
  }

  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await newsRepository.findBySlug(candidate)),
  );

  const cleanBody = sanitizeRichHtml(payload.bodyHtml);

  const created = await newsRepository.createWithMedia({
    data: {
      title: payload.title,
      slug,
      excerpt: payload.excerpt,
      bodyHtml: cleanBody,
      categoryId: payload.categoryId,
      coverMediaId: payload.coverMediaId ?? null,
      authorDisplayName: payload.authorDisplayName ?? session.user.name,
      isFeatured: payload.isFeatured,
      seoTitle: payload.seoTitle ?? null,
      seoDescription: payload.seoDescription ?? null,
      scheduledFor: payload.scheduledFor ? new Date(payload.scheduledFor) : null,
      status: "draft",
      authorId: session.user.id,
    },
    supportingMediaIds: payload.supportingMediaIds,
  });

  await recordContentRevision({
    entityType: "news",
    entityId: created.id,
    snapshot: {
      title: created.title,
      slug: created.slug,
      excerpt: created.excerpt,
      bodyHtml: created.bodyHtml,
      status: created.status,
    },
    changeSummary: "Membuat draft berita awal",
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "news.created",
    entityType: "news",
    entityId: created.id,
    summary: `Membuat draft berita "${created.title}".`,
  });

  return created;
}

export async function updateAdminNews(
  id: string,
  payload: Partial<NewsPayload>,
  session: AuthenticatedSession,
) {
  const existing = await newsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Berita tidak ditemukan.");
  }

  const perms = session.user.permissions;
  const canEditAny = hasPermission(perms, "news.edit_any");
  const canEditOwn =
    hasPermission(perms, "news.edit_own") &&
    existing.authorId === session.user.id &&
    (existing.status === "draft" || existing.status === "revision_required");

  if (!canEditAny && !canEditOwn) {
    throw new AuthorizationError(
      "Anda tidak memiliki izin mengubah berita ini pada status saat ini.",
    );
  }

  let nextSlug = existing.slug;
  if (payload.slug && payload.slug !== existing.slug) {
    nextSlug = await ensureUniqueSlug(payload.slug, async (candidate) =>
      Boolean(await newsRepository.findBySlug(candidate, id)),
    );
  }

  const updated = await newsRepository.updateWithMediaAndRedirect({
    id,
    redirect:
      nextSlug !== existing.slug && existing.status === "published"
        ? { oldSlug: existing.slug, newSlug: nextSlug }
        : null,
    data: {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(nextSlug !== existing.slug ? { slug: nextSlug } : {}),
      ...(payload.excerpt !== undefined ? { excerpt: payload.excerpt } : {}),
      ...(payload.bodyHtml !== undefined
        ? { bodyHtml: sanitizeRichHtml(payload.bodyHtml) }
        : {}),
      ...(payload.categoryId !== undefined ? { categoryId: payload.categoryId } : {}),
      ...(payload.coverMediaId !== undefined ? { coverMediaId: payload.coverMediaId } : {}),
      ...(payload.authorDisplayName !== undefined
        ? { authorDisplayName: payload.authorDisplayName }
        : {}),
      ...(payload.isFeatured !== undefined ? { isFeatured: payload.isFeatured } : {}),
      ...(payload.seoTitle !== undefined ? { seoTitle: payload.seoTitle } : {}),
      ...(payload.seoDescription !== undefined
        ? { seoDescription: payload.seoDescription }
        : {}),
    },
    supportingMediaIds: payload.supportingMediaIds,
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
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "news.updated",
    entityType: "news",
    entityId: id,
    summary: `Memperbarui berita "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminNews(id: string, session: AuthenticatedSession) {
  const existing = await newsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Berita tidak ditemukan.");
  }

  await newsRepository.softDelete(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "news.deleted",
    entityType: "news",
    entityId: id,
    summary: `Menghapus berita "${existing.title}".`,
  });

  return { deleted: true };
}

export async function transitionAdminNews(
  id: string,
  payload: StatusTransitionPayload,
  session: AuthenticatedSession,
) {
  const existing = await newsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Berita tidak ditemukan.");
  }

  const check = validateStatusTransition({
    module: "news",
    from: existing.status as ContentStatusValue,
    to: payload.status,
    userPermissions: session.user.permissions,
  });

  if (!check.allowed) {
    throw new AuthorizationError(check.reason);
  }

  if (payload.status === "scheduled" && !payload.scheduledFor && !existing.scheduledFor) {
    throw new ValidationError("Tanggal dan waktu jadwal publikasi wajib diisi.");
  }

  const now = new Date();
  const updated = await newsRepository.updateById(id, {
    status: payload.status,
    reviewNotes:
      payload.reviewNotes !== undefined ? payload.reviewNotes : existing.reviewNotes,
    ...(payload.status === "in_review" || payload.status === "revision_required"
      ? { reviewedById: session.user.id }
      : {}),
    ...(payload.status === "approved"
      ? { reviewedById: session.user.id, approvedById: session.user.id }
      : {}),
    ...(payload.status === "scheduled"
      ? {
          scheduledFor: payload.scheduledFor
            ? new Date(payload.scheduledFor)
            : existing.scheduledFor,
        }
      : {}),
    ...(payload.status === "published"
      ? {
          publishedAt: existing.publishedAt ?? now,
          publishedById: session.user.id,
        }
      : {}),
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
    changeSummary: `Status berubah dari ${existing.status} ke ${updated.status}${payload.reviewNotes ? ` (${payload.reviewNotes})` : ""}`,
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: `news.status.${updated.status}`,
    entityType: "news",
    entityId: id,
    summary: `Mengubah status berita "${updated.title}" dari ${existing.status} ke ${updated.status}.`,
  });

  if (updated.status === "submitted") {
    await createNotificationsForRoles({
      roleKeys: ["editor", "school_admin", "super_admin"],
      type: "content_submitted",
      title: "Berita Menunggu Pemeriksaan",
      message: `"${updated.title}" dikirim untuk pemeriksaan editorial.`,
      linkUrl: `/admin/berita`,
      excludeUserId: session.user.id,
    });
  } else if (updated.status === "revision_required" && updated.authorId) {
    await createNotificationForUser({
      userId: updated.authorId,
      type: "revision_required",
      title: "Berita Perlu Revisi",
      message: `"${updated.title}" memerlukan perbaikan${payload.reviewNotes ? `: ${payload.reviewNotes}` : "."}`,
      linkUrl: `/admin/berita`,
    });
  } else if (updated.status === "approved") {
    await createNotificationsForRoles({
      roleKeys: ["school_admin", "super_admin"],
      type: "content_approved",
      title: "Berita Siap Terbit",
      message: `"${updated.title}" telah disetujui dan siap dijadwalkan/diterbitkan.`,
      linkUrl: `/admin/berita`,
    });
  } else if (updated.status === "published" && updated.authorId) {
    await createNotificationForUser({
      userId: updated.authorId,
      type: "content_published",
      title: "Berita Diterbitkan",
      message: `"${updated.title}" sekarang tayang di website publik.`,
      linkUrl: `/berita/${updated.slug}`,
    });
  }

  return updated;
}

export async function restoreAdminNewsRevision(
  id: string,
  revisionId: string,
  session: AuthenticatedSession,
) {
  const revision = await newsRepository.findRevision(revisionId, id);
  if (!revision) {
    throw new NotFoundError("Revisi tidak ditemukan.");
  }

  const snap = revision.snapshot as Record<string, unknown>;
  const title = typeof snap.title === "string" ? snap.title : undefined;
  const excerpt = typeof snap.excerpt === "string" ? snap.excerpt : undefined;
  const bodyHtml =
    typeof snap.bodyHtml === "string" ? sanitizeRichHtml(snap.bodyHtml) : undefined;

  const updated = await newsRepository.updateById(id, {
    ...(title ? { title } : {}),
    ...(excerpt ? { excerpt } : {}),
    ...(bodyHtml ? { bodyHtml } : {}),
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
    changeSummary: `Memulihkan konten dari versi v${revision.version}`,
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "news.revision_restored",
    entityType: "news",
    entityId: id,
    summary: `Memulihkan berita "${updated.title}" ke revisi v${revision.version}.`,
  });

  return updated;
}
