import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const galleryRepository = {
  findManyForAdmin() {
    return prisma.galleryAlbum.findMany({
      orderBy: [{ year: "desc" }, { updatedAt: "desc" }],
      include: {
        coverMedia: { select: { id: true, altText: true } },
        items: {
          orderBy: { sortOrder: "asc" },
          include: { media: { select: { id: true, altText: true, visibility: true } } },
        },
      },
    });
  },

  findBySlug(slug: string) {
    return prisma.galleryAlbum.findUnique({
      where: { slug },
      select: { id: true },
    });
  },

  findById(id: string) {
    return prisma.galleryAlbum.findUnique({ where: { id } });
  },

  createWithItems(params: {
    data: Prisma.GalleryAlbumUncheckedCreateInput;
    items?: Array<{ mediaId: string; caption?: string | null }>;
  }) {
    return prisma.$transaction(async (tx) => {
      const album = await tx.galleryAlbum.create({ data: params.data });

      if (params.items && params.items.length > 0) {
        await tx.galleryItem.createMany({
          data: params.items.map((item, idx) => ({
            albumId: album.id,
            mediaId: item.mediaId,
            caption: item.caption ?? null,
            sortOrder: idx,
          })),
        });
      }

      return album;
    });
  },

  updateWithItems(params: {
    id: string;
    data: Prisma.GalleryAlbumUncheckedUpdateInput;
    items?: Array<{ mediaId: string; caption?: string | null }>;
  }) {
    return prisma.$transaction(async (tx) => {
      const album = await tx.galleryAlbum.update({
        where: { id: params.id },
        data: params.data,
      });

      if (params.items) {
        await tx.galleryItem.deleteMany({ where: { albumId: params.id } });
        if (params.items.length > 0) {
          await tx.galleryItem.createMany({
            data: params.items.map((item, idx) => ({
              albumId: params.id,
              mediaId: item.mediaId,
              caption: item.caption ?? null,
              sortOrder: idx,
            })),
          });
        }
      }

      return album;
    });
  },

  deleteById(id: string) {
    return prisma.galleryAlbum.delete({ where: { id } });
  },
};
