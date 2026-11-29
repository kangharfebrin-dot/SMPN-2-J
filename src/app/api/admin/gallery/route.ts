import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { hasPermission } from "@/lib/auth/permissions";
import { handleApiError, okResponse } from "@/lib/http/responses";
import { GalleryAlbumPayloadSchema } from "@/lib/validation/schemas";
import { ensureUniqueSlug } from "@/server/services/content-helpers";
import { recordAuditLog } from "@/lib/audit/audit-log";

export async function GET() {
  try {
    const guard = await guardAdminRead("gallery.read");
    if (!guard.ok) return guard.response;

    const items = await prisma.galleryAlbum.findMany({
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
      include: {
        coverMedia: { select: { id: true, altText: true } },
        items: {
          orderBy: { sortOrder: "asc" },
          include: { media: { select: { id: true, altText: true, visibility: true } } },
        },
      },
    });
    return okResponse({ items });
  } catch (err) {
    return handleApiError(err, "admin.gallery.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "gallery.upload");
    if (!guard.ok) return guard.response;

    const parsed = GalleryAlbumPayloadSchema.parse(await request.json());
    const canManage = hasPermission(guard.session.user.permissions, "gallery.manage");

    const consentVerified = canManage ? parsed.consentVerified : false;
    const status = canManage && consentVerified ? parsed.status : "draft";

    const slug = await ensureUniqueSlug(parsed.slug || parsed.title, async (c) => {
      const found = await prisma.galleryAlbum.findUnique({
        where: { slug: c },
        select: { id: true },
      });
      return Boolean(found);
    });

    const created = await prisma.$transaction(async (tx) => {
      const album = await tx.galleryAlbum.create({
        data: {
          title: parsed.title,
          slug,
          category: parsed.category,
          year: parsed.year,
          eventDate: parsed.eventDate ? new Date(parsed.eventDate) : null,
          description: parsed.description ?? null,
          coverMediaId: parsed.coverMediaId ?? null,
          consentVerified,
          status,
          authorId: guard.session.user.id,
          ...(status === "published"
            ? { approvedById: guard.session.user.id, publishedAt: new Date() }
            : {}),
        },
      });

      if (parsed.items && parsed.items.length > 0) {
        await tx.galleryItem.createMany({
          data: parsed.items.map((item, idx) => ({
            albumId: album.id,
            mediaId: item.mediaId,
            caption: item.caption ?? null,
            sortOrder: idx,
          })),
        });
      }

      return album;
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "gallery.created",
      entityType: "gallery_album",
      entityId: created.id,
      summary: `Membuat album galeri "${created.title}" (izin: ${consentVerified}).`,
    });

    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err, "admin.gallery.create");
  }
}
