import { prisma } from "@/lib/db/prisma";
import { syncScheduledPublications } from "@/server/services/scheduled-publisher";
import { getSchoolProfile } from "@/lib/content/school-service";
import type { Prisma } from "@prisma/client";

export async function getPublishedPageBySlug(slug: string) {
  await syncScheduledPublications();
  return prisma.page.findFirst({
    where: { slug, status: "published", deletedAt: null },
  });
}

export async function listActiveAnnouncements(options?: {
  limit?: number;
  page?: number;
  category?: string;
  includeExpired?: boolean;
}) {
  const now = new Date();
  const limit = Math.min(30, options?.limit ?? 10);
  const page = Math.max(1, options?.page ?? 1);
  const skip = (page - 1) * limit;

  const where: Prisma.AnnouncementWhereInput = {
    status: "published",
    deletedAt: null,
    ...(options?.category ? { category: options.category } : {}),
    ...(!options?.includeExpired
      ? {
          AND: [
            { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
            { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.announcement.findMany({
      where,
      orderBy: [{ priority: "desc" }, { publishedAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.announcement.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function listPublishedEvents(options?: {
  limit?: number;
  page?: number;
  upcomingOnly?: boolean;
}) {
  const now = new Date();
  const limit = Math.min(50, options?.limit ?? 12);
  const page = Math.max(1, options?.page ?? 1);
  const skip = (page - 1) * limit;

  const where: Prisma.EventWhereInput = {
    status: "published",
    ...(options?.upcomingOnly
      ? {
          startAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
          eventStatus: { in: ["upcoming", "ongoing"] },
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.event.findMany({
      where,
      orderBy: { startAt: options?.upcomingOnly ? "asc" : "desc" },
      skip,
      take: limit,
    }),
    prisma.event.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function listPublishedTeachers() {
  return prisma.teacherProfile.findMany({
    where: {
      status: "published",
      publicationApproved: true,
    },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { fullName: "asc" }],
    include: {
      photoMedia: {
        select: { id: true, altText: true, visibility: true, consentVerified: true },
      },
    },
  });
}

export async function listPublishedPrograms(category?: string) {
  return prisma.program.findMany({
    where: {
      status: "published",
      ...(category ? { category } : {}),
    },
    orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
    include: {
      coverMedia: { select: { id: true, altText: true, visibility: true } },
    },
  });
}

export async function listPublishedExtracurriculars() {
  return prisma.extracurricular.findMany({
    where: {
      status: "published",
      isActive: true,
    },
    orderBy: { name: "asc" },
    include: {
      coverMedia: { select: { id: true, altText: true, visibility: true } },
    },
  });
}

export async function listPublishedAchievements(filters?: {
  category?: string;
  year?: number;
  level?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page ?? 1);
  const limit = Math.min(24, filters?.limit ?? 12);
  const skip = (page - 1) * limit;

  const where: Prisma.AchievementWhereInput = {
    status: "published",
    ...(filters?.category ? { category: filters.category } : {}),
    ...(filters?.year ? { year: filters.year } : {}),
    ...(filters?.level
      ? { level: filters.level as Prisma.EnumAchievementLevelFilter }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.achievement.findMany({
      where,
      orderBy: [{ year: "desc" }, { achievedAt: "desc" }],
      skip,
      take: limit,
      include: {
        media: { select: { id: true, altText: true, visibility: true } },
      },
    }),
    prisma.achievement.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function listPublishedGalleryAlbums(filters?: {
  category?: string;
  year?: number;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page ?? 1);
  const limit = Math.min(24, filters?.limit ?? 9);
  const skip = (page - 1) * limit;

  const where: Prisma.GalleryAlbumWhereInput = {
    status: "published",
    consentVerified: true,
    ...(filters?.category ? { category: filters.category } : {}),
    ...(filters?.year ? { year: filters.year } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.galleryAlbum.findMany({
      where,
      orderBy: [{ year: "desc" }, { eventDate: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
      include: {
        coverMedia: { select: { id: true, altText: true, visibility: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.galleryAlbum.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getPublishedGalleryAlbumBySlug(slug: string) {
  return prisma.galleryAlbum.findFirst({
    where: {
      slug,
      status: "published",
      consentVerified: true,
    },
    include: {
      coverMedia: { select: { id: true, altText: true, visibility: true } },
      items: {
        orderBy: { sortOrder: "asc" },
        include: {
          media: {
            select: {
              id: true,
              altText: true,
              caption: true,
              mediaType: true,
              visibility: true,
              consentVerified: true,
            },
          },
        },
      },
    },
  });
}

export async function listPublicDocuments(filters?: {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page ?? 1);
  const limit = Math.min(30, filters?.limit ?? 15);
  const skip = (page - 1) * limit;

  const where: Prisma.DocumentWhereInput = {
    status: "published",
    isPublic: true,
    ...(filters?.category ? { category: filters.category } : {}),
    ...(filters?.search
      ? {
          OR: [
            { title: { contains: filters.search, mode: "insensitive" } },
            { description: { contains: filters.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.document.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
      skip,
      take: limit,
      include: {
        media: {
          select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
        },
      },
    }),
    prisma.document.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function listPublishedFaqs(filters?: {
  category?: string;
  search?: string;
}) {
  return prisma.faq.findMany({
    where: {
      status: "published",
      ...(filters?.category ? { category: filters.category } : {}),
      ...(filters?.search
        ? {
            OR: [
              { question: { contains: filters.search, mode: "insensitive" } },
              { answerHtml: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }],
  });
}

export async function getPublishedPpdbInfo() {
  return prisma.ppdbInfo.findUnique({
    where: { key: "default" },
  });
}

export async function getHomepageData() {
  await syncScheduledPublications();
  const now = new Date();

  const [
    profile,
    latestNews,
    activeAnnouncements,
    upcomingEvents,
    programs,
    extracurriculars,
    achievements,
    galleryAlbums,
    faqs,
  ] = await Promise.all([
    getSchoolProfile(),
    prisma.news.findMany({
      where: { status: "published", deletedAt: null },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 4,
      include: {
        category: true,
        coverMedia: { select: { id: true, altText: true, visibility: true } },
      },
    }),
    prisma.announcement.findMany({
      where: {
        status: "published",
        deletedAt: null,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
        ],
      },
      orderBy: [{ priority: "desc" }, { publishedAt: "desc" }],
      take: 4,
    }),
    prisma.event.findMany({
      where: {
        status: "published",
        eventStatus: { in: ["upcoming", "ongoing"] },
        startAt: { gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) },
      },
      orderBy: { startAt: "asc" },
      take: 4,
    }),
    prisma.program.findMany({
      where: { status: "published" },
      orderBy: [{ isFeatured: "desc" }, { publishedAt: "desc" }],
      take: 4,
      include: {
        coverMedia: { select: { id: true, altText: true, visibility: true } },
      },
    }),
    prisma.extracurricular.findMany({
      where: { status: "published", isActive: true },
      orderBy: { name: "asc" },
      take: 6,
    }),
    prisma.achievement.findMany({
      where: { status: "published" },
      orderBy: [{ year: "desc" }, { achievedAt: "desc" }],
      take: 4,
    }),
    prisma.galleryAlbum.findMany({
      where: { status: "published", consentVerified: true },
      orderBy: [{ year: "desc" }, { eventDate: "desc" }],
      take: 4,
      include: {
        coverMedia: { select: { id: true, altText: true, visibility: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.faq.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
      take: 5,
    }),
  ]);

  return {
    profile,
    latestNews,
    activeAnnouncements,
    upcomingEvents,
    programs,
    extracurriculars,
    achievements,
    galleryAlbums,
    faqs,
  };
}

export async function searchPublicContent(query: string) {
  const q = query.trim();
  if (!q) {
    return { news: [], announcements: [], events: [], programs: [], documents: [], faqs: [], pages: [] };
  }

  const now = new Date();
  const [news, announcements, events, programs, documents, faqs, pages] =
    await Promise.all([
      prisma.news.findMany({
        where: {
          status: "published",
          deletedAt: null,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 8,
        orderBy: { publishedAt: "desc" },
        select: { id: true, title: true, slug: true, excerpt: true, publishedAt: true },
      }),
      prisma.announcement.findMany({
        where: {
          status: "published",
          deletedAt: null,
          AND: [
            { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
            {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { summary: { contains: q, mode: "insensitive" } },
              ],
            },
          ],
        },
        take: 6,
        orderBy: { publishedAt: "desc" },
        select: { id: true, title: true, slug: true, summary: true, publishedAt: true },
      }),
      prisma.event.findMany({
        where: {
          status: "published",
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
        orderBy: { startAt: "desc" },
        select: { id: true, title: true, slug: true, startAt: true, location: true },
      }),
      prisma.program.findMany({
        where: {
          status: "published",
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
        select: { id: true, name: true, slug: true, summary: true, category: true },
      }),
      prisma.document.findMany({
        where: {
          status: "published",
          isPublic: true,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
        select: { id: true, title: true, category: true, description: true },
      }),
      prisma.faq.findMany({
        where: {
          status: "published",
          OR: [
            { question: { contains: q, mode: "insensitive" } },
            { answerHtml: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
        select: { id: true, question: true, category: true },
      }),
      prisma.page.findMany({
        where: {
          status: "published",
          deletedAt: null,
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 6,
        select: { id: true, title: true, slug: true, summary: true },
      }),
    ]);

  return { news, announcements, events, programs, documents, faqs, pages };
}
