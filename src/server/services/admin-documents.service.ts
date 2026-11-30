import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { NotFoundError } from "@/lib/http/errors";
import type { DocumentPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { documentsRepository } from "@/server/repositories/documents.repository";

type DocumentPayload = z.infer<typeof DocumentPayloadSchema>;

export async function listAdminDocuments() {
  return documentsRepository.findManyForAdmin();
}

export async function createAdminDocument(
  payload: DocumentPayload,
  session: AuthenticatedSession,
) {
  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await documentsRepository.findBySlug(candidate)),
  );

  const created = await documentsRepository.create({
    title: payload.title,
    slug,
    category: payload.category,
    description: payload.description ?? null,
    mediaId: payload.mediaId,
    isPublic: payload.isPublic,
    status: payload.status,
    authorId: session.user.id,
    ...(payload.status === "published"
      ? { approvedById: session.user.id, publishedAt: new Date() }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "document.created",
    entityType: "document",
    entityId: created.id,
    summary: `Menambahkan dokumen "${created.title}" (publik: ${created.isPublic}).`,
  });

  return created;
}

export async function updateAdminDocument(
  id: string,
  payload: Partial<DocumentPayload>,
  session: AuthenticatedSession,
) {
  const existing = await documentsRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Dokumen tidak ditemukan.");
  }

  const updated = await documentsRepository.updateById(id, {
    ...(payload.title !== undefined ? { title: payload.title } : {}),
    ...(payload.category !== undefined ? { category: payload.category } : {}),
    ...(payload.description !== undefined ? { description: payload.description } : {}),
    ...(payload.mediaId !== undefined ? { mediaId: payload.mediaId } : {}),
    ...(payload.isPublic !== undefined ? { isPublic: payload.isPublic } : {}),
    ...(payload.status !== undefined
      ? {
          status: payload.status,
          ...(payload.status === "published" && !existing.publishedAt
            ? { publishedAt: new Date(), approvedById: session.user.id }
            : {}),
        }
      : {}),
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "document.updated",
    entityType: "document",
    entityId: id,
    summary: `Memperbarui dokumen "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminDocument(id: string, session: AuthenticatedSession) {
  const existing = await documentsRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Dokumen tidak ditemukan.");
  }

  await documentsRepository.deleteById(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "document.deleted",
    entityType: "document",
    entityId: id,
    summary: `Menghapus dokumen "${existing.title}".`,
  });

  return { deleted: true };
}
