import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { AuthorizationError, NotFoundError } from "@/lib/http/errors";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type { PagePayloadSchema, StatusTransitionSchema } from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { listContentRevisions, recordContentRevision } from "@/lib/workflow/revisions";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { pagesRepository } from "@/server/repositories/pages.repository";

type PagePayload = z.infer<typeof PagePayloadSchema>;
type StatusTransitionPayload = z.infer<typeof StatusTransitionSchema>;

export async function listAdminPages(search?: string) {
  return pagesRepository.findManyForAdmin(search);
}

export async function getAdminPageDetail(id: string) {
  const item = await pagesRepository.findActiveById(id);
  if (!item) {
    throw new NotFoundError("Halaman tidak ditemukan.");
  }

  const revisions = await listContentRevisions("page", id);
  return { item, revisions };
}

export async function createAdminPage(
  payload: PagePayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await pagesRepository.findBySlug(candidate)),
  );

  const created = await pagesRepository.create({
    title: payload.title,
    slug,
    sectionGroup: payload.sectionGroup,
    summary: payload.summary ?? null,
    bodyHtml: sanitizeRichHtml(payload.bodyHtml),
    seoTitle: payload.seoTitle ?? null,
    seoDescription: payload.seoDescription ?? null,
    status: "draft",
    authorId: session.user.id,
    updatedById: session.user.id,
  });

  await recordContentRevision({
    entityType: "page",
    entityId: created.id,
    snapshot: {
      title: created.title,
      slug: created.slug,
      summary: created.summary,
      bodyHtml: created.bodyHtml,
      status: created.status,
    },
    changeSummary: "Membuat halaman baru",
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "page.created",
    entityType: "page",
    entityId: created.id,
    summary: `Membuat halaman "${created.title}".`,
  });

  return created;
}

export async function updateAdminPage(
  id: string,
  payload: Partial<PagePayload>,
  session: AuthenticatedSession,
) {
  const existing = await pagesRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Halaman tidak ditemukan.");
  }

  const updated = await pagesRepository.updateById(id, {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.summary !== undefined ? { summary: payload.summary } : {}),
    ...(payload.bodyHtml !== undefined
      ? { bodyHtml: sanitizeRichHtml(payload.bodyHtml) }
      : {}),
    ...(payload.seoTitle !== undefined ? { seoTitle: payload.seoTitle } : {}),
    ...(payload.seoDescription !== undefined
      ? { seoDescription: payload.seoDescription }
      : {}),
    updatedById: session.user.id,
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
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "page.updated",
    entityType: "page",
    entityId: id,
    summary: `Memperbarui halaman "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminPage(id: string, session: AuthenticatedSession) {
  const existing = await pagesRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Halaman tidak ditemukan.");
  }

  await pagesRepository.softDelete(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "page.deleted",
    entityType: "page",
    entityId: id,
    summary: `Menghapus halaman "${existing.title}".`,
  });

  return { deleted: true };
}

export async function transitionAdminPage(
  id: string,
  payload: StatusTransitionPayload,
  session: AuthenticatedSession,
) {
  const existing = await pagesRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Halaman tidak ditemukan.");
  }

  const check = validateStatusTransition({
    module: "pages",
    from: existing.status as ContentStatusValue,
    to: payload.status,
    userPermissions: session.user.permissions,
  });
  if (!check.allowed) {
    throw new AuthorizationError(check.reason);
  }

  const updated = await pagesRepository.updateById(id, {
    status: payload.status,
    reviewNotes:
      payload.reviewNotes !== undefined ? payload.reviewNotes : existing.reviewNotes,
    ...(payload.status === "approved" ? { approvedById: session.user.id } : {}),
    ...(payload.status === "published"
      ? { publishedAt: existing.publishedAt ?? new Date() }
      : {}),
    ...(payload.status === "scheduled" && payload.scheduledFor
      ? { scheduledFor: new Date(payload.scheduledFor) }
      : {}),
    updatedById: session.user.id,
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
    changeSummary: `Status halaman berubah dari ${existing.status} ke ${updated.status}`,
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: `page.status.${updated.status}`,
    entityType: "page",
    entityId: id,
    summary: `Mengubah status halaman "${updated.title}" ke ${updated.status}.`,
  });

  return updated;
}

export async function restoreAdminPageRevision(
  id: string,
  revisionId: string,
  session: AuthenticatedSession,
) {
  const revision = await pagesRepository.findRevision(revisionId, id);
  if (!revision) {
    throw new NotFoundError("Revisi tidak ditemukan.");
  }

  const snap = revision.snapshot as Record<string, unknown>;
  const updated = await pagesRepository.updateById(id, {
    ...(typeof snap.title === "string" ? { title: snap.title } : {}),
    ...(typeof snap.summary === "string" ? { summary: snap.summary } : {}),
    ...(typeof snap.bodyHtml === "string"
      ? { bodyHtml: sanitizeRichHtml(snap.bodyHtml) }
      : {}),
    updatedById: session.user.id,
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
    changeSummary: `Memulihkan halaman ke versi v${revision.version}`,
    createdById: session.user.id,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "page.revision_restored",
    entityType: "page",
    entityId: id,
    summary: `Memulihkan halaman "${updated.title}" ke versi v${revision.version}.`,
  });

  return updated;
}
