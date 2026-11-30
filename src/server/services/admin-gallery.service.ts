import type { z } from "zod";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { NotFoundError, ValidationError } from "@/lib/http/errors";
import type { GalleryAlbumPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { galleryRepository } from "@/server/repositories/gallery.repository";

type GalleryPayload = z.infer<typeof GalleryAlbumPayloadSchema>;

export async function listAdminGallery() {
  return galleryRepository.findManyForAdmin();
}

export async function createAdminGallery(
  payload: GalleryPayload,
  session: AuthenticatedSession,
) {
  const canManage = hasPermission(session.user.permissions, "gallery.manage");

  const consentVerified = canManage ? payload.consentVerified : false;
  const status = canManage && consentVerified ? payload.status : "draft";

  const slug = await ensureUniqueSlug(payload.slug || payload.title, async (candidate) =>
    Boolean(await galleryRepository.findBySlug(candidate)),
  );

  const created = await galleryRepository.createWithItems({
    data: {
      title: payload.title,
      slug,
      category: payload.category,
      year: payload.year,
      eventDate: payload.eventDate ? new Date(payload.eventDate) : null,
      description: payload.description ?? null,
      coverMediaId: payload.coverMediaId ?? null,
      consentVerified,
      status,
      authorId: session.user.id,
      ...(status === "published"
        ? { approvedById: session.user.id, publishedAt: new Date() }
        : {}),
    },
    items: payload.items,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "gallery.created",
    entityType: "gallery_album",
    entityId: created.id,
    summary: `Membuat album galeri "${created.title}" (izin: ${consentVerified}).`,
  });

  return created;
}

export async function updateAdminGallery(
  id: string,
  payload: Partial<GalleryPayload>,
  session: AuthenticatedSession,
) {
  const existing = await galleryRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Album galeri tidak ditemukan.");
  }

  const nextConsent =
    payload.consentVerified !== undefined
      ? payload.consentVerified
      : existing.consentVerified;

  if (payload.status === "published" && !nextConsent) {
    throw new ValidationError(
      "Album galeri tidak dapat diterbitkan sebelum verifikasi izin publikasi dicentang.",
    );
  }

  const updated = await galleryRepository.updateWithItems({
    id,
    data: {
      ...(payload.title !== undefined ? { title: payload.title } : {}),
      ...(payload.category !== undefined ? { category: payload.category } : {}),
      ...(payload.year !== undefined ? { year: payload.year } : {}),
      ...(payload.eventDate !== undefined
        ? { eventDate: payload.eventDate ? new Date(payload.eventDate) : null }
        : {}),
      ...(payload.description !== undefined ? { description: payload.description } : {}),
      ...(payload.coverMediaId !== undefined ? { coverMediaId: payload.coverMediaId } : {}),
      consentVerified: nextConsent,
      ...(payload.status !== undefined
        ? {
            status: payload.status,
            ...(payload.status === "published" && !existing.publishedAt
              ? { publishedAt: new Date(), approvedById: session.user.id }
              : {}),
          }
        : {}),
    },
    items: payload.items,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "gallery.updated",
    entityType: "gallery_album",
    entityId: id,
    summary: `Memperbarui album galeri "${updated.title}".`,
  });

  return updated;
}

export async function deleteAdminGallery(id: string, session: AuthenticatedSession) {
  const existing = await galleryRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Album galeri tidak ditemukan.");
  }

  await galleryRepository.deleteById(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "gallery.deleted",
    entityType: "gallery_album",
    entityId: id,
    summary: `Menghapus album galeri "${existing.title}".`,
  });

  return { deleted: true };
}
