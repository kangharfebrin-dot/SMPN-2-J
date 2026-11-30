import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const systemRepository = {
  // Aspirations
  listAspirations(params: {
    where: Prisma.AspirationWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.aspiration.findMany({
        where: params.where,
        orderBy: { createdAt: "desc" },
        skip: params.skip,
        take: params.take,
        include: {
          handledBy: { select: { id: true, name: true } },
        },
      }),
      prisma.aspiration.count({ where: params.where }),
    ]);
  },
  findAspirationById(id: string) {
    return prisma.aspiration.findUnique({ where: { id } });
  },
  updateAspiration(id: string, data: Prisma.AspirationUncheckedUpdateInput) {
    return prisma.aspiration.update({ where: { id }, data });
  },
  deleteAspiration(id: string) {
    return prisma.aspiration.delete({ where: { id } });
  },

  // PPDB
  findPpdbDefault() {
    return prisma.ppdbInfo.findUnique({ where: { key: "default" } });
  },
  upsertPpdbDefault(params: {
    create: Prisma.PpdbInfoUncheckedCreateInput;
    update: Prisma.PpdbInfoUncheckedUpdateInput;
  }) {
    return prisma.ppdbInfo.upsert({
      where: { key: "default" },
      create: params.create,
      update: params.update,
    });
  },

  // Notifications
  listUserNotifications(userId: string, take = 25) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take,
    });
  },
  markAllNotificationsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  },
  markNotificationRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  },

  // Audit Logs
  listAuditLogs(params: {
    where: Prisma.AuditLogWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.auditLog.findMany({
        where: params.where,
        orderBy: { createdAt: "desc" },
        skip: params.skip,
        take: params.take,
      }),
      prisma.auditLog.count({ where: params.where }),
    ]);
  },

  // Backup Snapshot
  exportSanitizedSnapshot() {
    return Promise.all([
      prisma.siteSetting.findMany(),
      prisma.page.findMany(),
      prisma.newsCategory.findMany(),
      prisma.news.findMany(),
      prisma.announcement.findMany(),
      prisma.event.findMany(),
      prisma.teacherProfile.findMany(),
      prisma.program.findMany(),
      prisma.extracurricular.findMany(),
      prisma.achievement.findMany(),
      prisma.galleryAlbum.findMany({ include: { items: true } }),
      prisma.document.findMany(),
      prisma.faq.findMany(),
      prisma.ppdbInfo.findMany(),
    ]);
  },

  // Dashboard Metrics
  getDashboardCounts(now: Date) {
    return Promise.all([
      prisma.news.count({ where: { deletedAt: null } }),
      prisma.news.count({ where: { deletedAt: null, status: "draft" } }),
      prisma.news.count({
        where: { deletedAt: null, status: { in: ["submitted", "in_review"] } },
      }),
      prisma.announcement.count({ where: { deletedAt: null } }),
      prisma.announcement.count({
        where: {
          deletedAt: null,
          status: "published",
          expiresAt: { lt: now },
        },
      }),
      prisma.event.count(),
      prisma.galleryAlbum.count(),
      prisma.aspiration.count({ where: { status: "new" } }),
      prisma.pageViewMetric.aggregate({ _sum: { views: true } }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);
  },
};
