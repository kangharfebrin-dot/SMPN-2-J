import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const newsRepository = {
  findManyForAdmin(params: {
    where: Prisma.NewsWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.news.findMany({
        where: params.where,
        orderBy: { updatedAt: "desc" },
        skip: params.skip,
        take: params.take,
        include: {
          category: true,
          author: { select: { id: true, name: true } },
          coverMedia: { select: { id: true, altText: true, originalName: true } },
        },
      }),
      prisma.news.count({ where: params.where }),
      prisma.newsCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
  },

  findCategoryById(id: string) {
    return prisma.newsCategory.findUnique({ where: { id } });
  },

  findBySlug(slug: string, excludeId?: string) {
    return prisma.news.findFirst({
      where: {
        slug,
        ...(excludeId ? { id: { not: excludeId } } : {}),
      },
      select: { id: true },
    });
  },

  findActiveById(id: string) {
    return prisma.news.findFirst({
      where: { id, deletedAt: null },
    });
  },

  findActiveDetailById(id: string) {
    return prisma.news.findFirst({
      where: { id, deletedAt: null },
      include: {
        category: true,
        coverMedia: true,
        supportingMedia: { orderBy: { sortOrder: "asc" }, include: { media: true } },
      },
    });
  },

  createWithMedia(params: {
    data: Prisma.NewsUncheckedCreateInput;
    supportingMediaIds?: string[];
  }) {
    return prisma.$transaction(async (tx) => {
      const news = await tx.news.create({ data: params.data });

      if (params.supportingMediaIds && params.supportingMediaIds.length > 0) {
        await tx.newsMedia.createMany({
          data: params.supportingMediaIds.map((mediaId, index) => ({
            newsId: news.id,
            mediaId,
            sortOrder: index,
          })),
        });
      }

      return news;
    });
  },

  updateWithMediaAndRedirect(params: {
    id: string;
    data: Prisma.NewsUncheckedUpdateInput;
    supportingMediaIds?: string[];
    redirect?: { oldSlug: string; newSlug: string } | null;
  }) {
    return prisma.$transaction(async (tx) => {
      if (params.redirect) {
        await tx.slugRedirect.upsert({
          where: {
            entityType_oldSlug: {
              entityType: "news",
              oldSlug: params.redirect.oldSlug,
            },
          },
          create: {
            entityType: "news",
            oldSlug: params.redirect.oldSlug,
            newSlug: params.redirect.newSlug,
          },
          update: { newSlug: params.redirect.newSlug },
        });
      }

      const item = await tx.news.update({
        where: { id: params.id },
        data: params.data,
      });

      if (params.supportingMediaIds) {
        await tx.newsMedia.deleteMany({ where: { newsId: params.id } });
        if (params.supportingMediaIds.length > 0) {
          await tx.newsMedia.createMany({
            data: params.supportingMediaIds.map((mediaId, index) => ({
              newsId: params.id,
              mediaId,
              sortOrder: index,
            })),
          });
        }
      }

      return item;
    });
  },

  updateById(id: string, data: Prisma.NewsUncheckedUpdateInput) {
    return prisma.news.update({
      where: { id },
      data,
    });
  },

  softDelete(id: string) {
    return prisma.news.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });
  },

  findRevision(revisionId: string, newsId: string) {
    return prisma.contentRevision.findFirst({
      where: { id: revisionId, entityType: "news", entityId: newsId },
    });
  },
};
