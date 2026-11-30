import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { AuthorizationError, NotFoundError } from "@/lib/http/errors";
import type {
  EventPayloadSchema,
  StatusTransitionSchema,
} from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { ensureUniqueSlug, parsePagination } from "@/server/services/content-helpers";
import { eventsRepository } from "@/server/repositories/events.repository";

type EventPayload = z.infer<typeof EventPayloadSchema>;
type StatusTransitionPayload = z.infer<typeof StatusTransitionSchema>;

export async function listAdminEvents(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 15);
  const search = searchParams.get("search")?.trim();
  const status = searchParams.get("status")?.trim();

  const where: Prisma.EventWhereInput = {
    ...(status ? { status: status as never } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await eventsRepository.findManyForAdmin({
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

export async function createAdminEvent(
  payload: EventPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await eventsRepository.findBySlug(candidate)),
  );

  const created = await eventsRepository.create({
    title: payload.title,
    slug,
    category: payload.category,
    description: payload.description,
    location: payload.location ?? null,
    startAt: new Date(payload.startAt),
    endAt: payload.endAt ? new Date(payload.endAt) : null,
    isAllDay: payload.isAllDay,
    eventStatus: payload.eventStatus,
    status: "draft",
    authorId: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "event.created",
    entityType: "event",
    entityId: created.id,
    summary: `Membuat draft agenda "${created.title}".`,
  });

  return created;
}

export async function updateAdminEvent(
  id: string,
  payload: Partial<EventPayload>,
  session: AuthenticatedSession,
) {
  const existing = await eventsRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Agenda tidak ditemukan.");
  }

  const canManage = hasPermission(session.user.permissions, "events.manage");
  const isOwnDraft =
    existing.authorId === session.user.id &&
    (existing.status === "draft" || existing.status === "revision_required");

  if (!canManage && !isOwnDraft) {
    throw new AuthorizationError("Tidak memiliki izin mengubah agenda ini.");
  }

  const updated = await eventsRepository.updateById(id, {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(payload.location !== undefined ? { location: payload.location } : {}),
    ...(payload.startAt !== undefined ? { startAt: new Date(payload.startAt) } : {}),
    ...(payload.endAt !== undefined
      ? { endAt: payload.endAt ? new Date(payload.endAt) : null }
      : {}),
    ...(payload.isAllDay !== undefined ? { isAllDay: payload.isAllDay } : {}),
    ...(payload.eventStatus !== undefined ? { eventStatus: payload.eventStatus } : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "event.updated",
    entityType: "event",
    entityId: id,
    summary: `Memperbarui agenda "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminEvent(id: string, session: AuthenticatedSession) {
  const existing = await eventsRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Agenda tidak ditemukan.");
  }

  await eventsRepository.deleteById(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "event.deleted",
    entityType: "event",
    entityId: id,
    summary: `Menghapus agenda "${existing.title}".`,
  });

  return { deleted: true };
}

export async function transitionAdminEvent(
  id: string,
  payload: StatusTransitionPayload,
  session: AuthenticatedSession,
) {
  const existing = await eventsRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Agenda tidak ditemukan.");
  }

  const check = validateStatusTransition({
    module: "events",
    from: existing.status as ContentStatusValue,
    to: payload.status,
    userPermissions: session.user.permissions,
  });
  if (!check.allowed) {
    throw new AuthorizationError(check.reason);
  }

  const updated = await eventsRepository.updateById(id, {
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
    action: `event.status.${updated.status}`,
    entityType: "event",
    entityId: id,
    summary: `Mengubah status agenda "${updated.title}" ke ${updated.status}.`,
  });

  return updated;
}
