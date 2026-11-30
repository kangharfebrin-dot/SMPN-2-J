import { prisma } from "@/lib/db/prisma";

export const publicRepository = {
  pingDatabase() {
    return prisma.$queryRaw`SELECT 1`;
  },

  createAspiration(data: {
    trackingCode: string;
    senderName: string | null;
    senderRole: string;
    senderContact: string | null;
    category: string;
    subject: string;
    message: string;
  }) {
    return prisma.aspiration.create({
      data: {
        ...data,
        privacyAccepted: true,
        status: "new",
      },
      select: {
        id: true,
        trackingCode: true,
        createdAt: true,
      },
    });
  },

  findActiveMediaById(id: string) {
    return prisma.mediaAsset.findFirst({
      where: { id, deletedAt: null },
    });
  },

  findDocumentWithMediaById(id: string) {
    return prisma.document.findUnique({
      where: { id },
      include: { media: true },
    });
  },

  incrementDocumentDownloadCount(id: string) {
    return prisma.document.update({
      where: { id },
      data: { downloadCount: { increment: 1 } },
    });
  },

  incrementNewsViewCount(id: string) {
    return prisma.news.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });
  },

  findPublishedAnnouncementBySlug(slug: string) {
    return prisma.announcement.findFirst({
      where: { slug, status: "published", deletedAt: null },
    });
  },

  getSitemapEntries() {
    return Promise.all([
      prisma.news.findMany({
        where: { status: "published", deletedAt: null },
        select: { slug: true, updatedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 200,
      }),
      prisma.galleryAlbum.findMany({
        where: { status: "published", consentVerified: true },
        select: { slug: true, updatedAt: true },
        take: 100,
      }),
    ]);
  },
};
