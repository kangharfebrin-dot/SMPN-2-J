import { prisma } from "@/lib/db/prisma";
import { syncScheduledPublications } from "@/server/services/scheduled-publisher";
import type { Prisma } from "@prisma/client";

export async function listPublishedNews(params: {
  page?: number;
  limit?: number;
  categorySlug?: string;
  search?: string;
}) {
  await syncScheduledPublications();

  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(24, Math.max(1, params.limit ?? 9));
  const skip = (page - 1) * limit;

  const where: Prisma.NewsWhereInput = {
    status: "published",
    deletedAt: null,
    ...(params.categorySlug
      ? { category: { slug: params.categorySlug } }
      : {}),
    ...(params.search
      ? {
          OR: [
            { title: { contains: params.search, mode: "insensitive" } },
            { excerpt: { contains: params.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total, categories, featured] = await Promise.all([
    prisma.news.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
      include: {
        category: true,
        coverMedia: {
          select: { id: true, altText: true, visibility: true },
        },
      },
    }),
    prisma.news.count({ where }),
    prisma.newsCategory.findMany({
      orderBy: { sortOrder: "asc" },
    }),
    page === 1 && !params.categorySlug && !params.search
      ? prisma.news.findFirst({
          where: { status: "published", deletedAt: null, isFeatured: true },
          orderBy: { publishedAt: "desc" },
          include: {
            category: true,
            coverMedia: {
              select: { id: true, altText: true, visibility: true },
            },
          },
        })
      : Promise.resolve(null),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    categories,
    featured,
  };
}

export async function getPublishedNewsBySlug(slug: string) {
  await syncScheduledPublications();

  const article = await prisma.news.findFirst({
    where: {
      slug,
      status: "published",
      deletedAt: null,
    },
    include: {
      category: true,
      coverMedia: {
        select: { id: true, altText: true, caption: true, visibility: true },
      },
      supportingMedia: {
        orderBy: { sortOrder: "asc" },
        include: {
          media: {
            select: { id: true, altText: true, caption: true, visibility: true },
          },
        },
      },
    },
  });

  if (!article) {
    const slugRedirect = await prisma.slugRedirect.findUnique({
      where: {
        entityType_oldSlug: { entityType: "news", oldSlug: slug },
      },
    });
    if (slugRedirect) {
      return { redirectToSlug: slugRedirect.newSlug, article: null, related: [] };
    }
    return { redirectToSlug: null, article: null, related: [] };
  }

  const related = await prisma.news.findMany({
    where: {
      status: "published",
      deletedAt: null,
      id: { not: article.id },
      categoryId: article.categoryId,
    },
    orderBy: { publishedAt: "desc" },
    take: 3,
    include: {
      category: true,
      coverMedia: { select: { id: true, altText: true, visibility: true } },
    },
  });

  return { redirectToSlug: null, article, related };
}
