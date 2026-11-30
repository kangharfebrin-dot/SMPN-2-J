import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const announcementsRepository = {
  findManyForAdmin(params: {
    where: Prisma.AnnouncementWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.announcement.findMany({
        where: params.where,
        orderBy: [{ updatedAt: "desc" }],
        skip: params.skip,
        take: params.take,
        include: { author: { select: { id: true, name: true } } },
      }),
      prisma.announcement.count({ where: params.where }),
    ]);
  },

  findBySlug(slug: string) {
    return prisma.announcement.findUnique({ where: { slug }, select: { id: true } });
  },

  findActiveById(id: string) {
    return prisma.announcement.findFirst({ where: { id, deletedAt: null } });
  },

  create(data: Prisma.AnnouncementUncheckedCreateInput) {
    return prisma.announcement.create({ data });
  },

  updateById(id: string, data: Prisma.AnnouncementUncheckedUpdateInput) {
    return prisma.announcement.update({ where: { id }, data });
  },

  softDelete(id: string) {
    return prisma.announcement.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });
  },
};
