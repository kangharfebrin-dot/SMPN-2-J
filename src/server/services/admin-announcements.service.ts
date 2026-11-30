import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { AuthorizationError, NotFoundError } from "@/lib/http/errors";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type {
  AnnouncementPayloadSchema,
  StatusTransitionSchema,
} from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { announcementsRepository } from "@/server/repositories/announcements.repository";

type AnnouncementPayload = z.infer<typeof AnnouncementPayloadSchema>;
type StatusTransitionPayload = z.infer<typeof StatusTransitionSchema>;

export async function listAdminAnnouncements(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 15);
  const search = searchParams.get("search")?.trim();
  const status = searchParams.get("status")?.trim();

  const where: Prisma.AnnouncementWhereInput = {
    deletedAt: null,
    ...(status ? { status: status as never } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { summary: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await announcementsRepository.findManyForAdmin({
    where,
    skip,
    take: limit,
  });

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function createAdminAnnouncement(
  payload: AnnouncementPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await announcementsRepository.findBySlug(candidate)),
  );

  const created = await announcementsRepository.create({
    title: payload.title,
    slug,
    category: payload.category,
    priority: payload.priority,
    summary: payload.summary,
    bodyHtml: sanitizeRichHtml(payload.bodyHtml),
    startsAt: payload.startsAt ? new Date(payload.startsAt) : null,
    expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null,
    status: "draft",
    authorId: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "announcement.created",
    entityType: "announcement",
    entityId: created.id,
    summary: `Membuat draft pengumuman "${created.title}".`,
  });

  return created;
}

export async function updateAdminAnnouncement(
  id: string,
  payload: Partial<AnnouncementPayload>,
  session: AuthenticatedSession,
) {
  const existing = await announcementsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Pengumuman tidak ditemukan.");
  }

  const canManage = hasPermission(session.user.permissions, "announcements.manage");
  const isOwnDraft =
    existing.authorId === session.user.id &&
    (existing.status === "draft" || existing.status === "revision_required");

  if (!canManage && !isOwnDraft) {
    throw new AuthorizationError("Tidak memiliki izin mengubah pengumuman ini.");
  }

  const updated = await announcementsRepository.updateById(id, {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.priority !== undefined ? { priority: payload.priority } : {}),
    ...(payload.summary !== undefined ? { summary: payload.summary } : {}),
    ...(payload.bodyHtml !== undefined
      ? { bodyHtml: sanitizeRichHtml(payload.bodyHtml) }
      : {}),
    ...(payload.startsAt !== undefined
      ? { startsAt: payload.startsAt ? new Date(payload.startsAt) : null }
      : {}),
    ...(payload.expiresAt !== undefined
      ? { expiresAt: payload.expiresAt ? new Date(payload.expiresAt) : null }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "announcement.updated",
    entityType: "announcement",
    entityId: id,
    summary: `Memperbarui pengumuman "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminAnnouncement(
  id: string,
  session: AuthenticatedSession,
) {
  const existing = await announcementsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Pengumuman tidak ditemukan.");
  }

  await announcementsRepository.softDelete(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "announcement.deleted",
    entityType: "announcement",
    entityId: id,
    summary: `Menghapus pengumuman "${existing.title}".`,
  });

  return { deleted: true };
}

export async function transitionAdminAnnouncement(
  id: string,
  payload: StatusTransitionPayload,
  session: AuthenticatedSession,
) {
  const existing = await announcementsRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Pengumuman tidak ditemukan.");
  }

  const check = validateStatusTransition({
    module: "announcements",
    from: existing.status as ContentStatusValue,
    to: payload.status,
    userPermissions: session.user.permissions,
  });
  if (!check.allowed) {
    throw new AuthorizationError(check.reason);
  }

  const updated = await announcementsRepository.updateById(id, {
    status: payload.status,
    reviewNotes:
      payload.reviewNotes !== undefined ? payload.reviewNotes : existing.reviewNotes,
    ...(payload.status === "approved" ? { approvedById: session.user.id } : {}),
    ...(payload.status === "published"
      ? { publishedAt: existing.publishedAt ?? new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: `announcement.status.${updated.status}`,
    entityType: "announcement",
    entityId: id,
    summary: `Mengubah status pengumuman "${updated.title}" ke ${updated.status}.`,
  });

  return updated;
}
