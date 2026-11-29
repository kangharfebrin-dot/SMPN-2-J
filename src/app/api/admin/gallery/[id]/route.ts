import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { GalleryAlbumPayloadSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "gallery.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!existing) return errorResponse("Album galeri tidak ditemukan.", 404);

    const parsed = GalleryAlbumPayloadSchema.partial().parse(await request.json());
    const nextConsent =
      parsed.consentVerified !== undefined
        ? parsed.consentVerified
        : existing.consentVerified;

    if (parsed.status === "published" && !nextConsent) {
      return errorResponse(
        "Album galeri tidak dapat diterbitkan sebelum verifikasi izin publikasi dicentang.",
        400,
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const album = await tx.galleryAlbum.update({
        where: { id },
        data: {
          ...(parsed.title !== undefined ? { title: parsed.title } : {}),
          ...(parsed.category !== undefined ? { category: parsed.category } : {}),
          ...(parsed.year !== undefined ? { year: parsed.year } : {}),
          ...(parsed.eventDate !== undefined
            ? { eventDate: parsed.eventDate ? new Date(parsed.eventDate) : null }
            : {}),
          ...(parsed.description !== undefined ? { description: parsed.description } : {}),
          ...(parsed.coverMediaId !== undefined ? { coverMediaId: parsed.coverMediaId } : {}),
          consentVerified: nextConsent,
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

      if (parsed.items) {
        await tx.galleryItem.deleteMany({ where: { albumId: id } });
        if (parsed.items.length > 0) {
          await tx.galleryItem.createMany({
            data: parsed.items.map((item, idx) => ({
              albumId: id,
              mediaId: item.mediaId,
              caption: item.caption ?? null,
              sortOrder: idx,
            })),
          });
        }
      }

      return album;
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "gallery.updated",
      entityType: "gallery_album",
      entityId: id,
      summary: `Memperbarui album galeri "${updated.title}".`,
    });

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.gallery.update");
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "gallery.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.galleryAlbum.findUnique({ where: { id } });
    if (!existing) return errorResponse("Album galeri tidak ditemukan.", 404);

    await prisma.galleryAlbum.delete({ where: { id } });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "gallery.deleted",
      entityType: "gallery_album",
      entityId: id,
      summary: `Menghapus album galeri "${existing.title}".`,
    });

    return okResponse({ deleted: true });
  } catch (err) {
    return handleApiError(err, "admin.gallery.delete");
  }
}
