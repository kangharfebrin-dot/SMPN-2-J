import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const eventsRepository = {
  findManyForAdmin(params: {
    where: Prisma.EventWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.event.findMany({
        where: params.where,
        orderBy: { startAt: "desc" },
        skip: params.skip,
        take: params.take,
      }),
      prisma.event.count({ where: params.where }),
    ]);
  },

  findBySlug(slug: string) {
    return prisma.event.findUnique({ where: { slug }, select: { id: true } });
  },

  findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  },

  create(data: Prisma.EventUncheckedCreateInput) {
    return prisma.event.create({ data });
  },

  updateById(id: string, data: Prisma.EventUncheckedUpdateInput) {
    return prisma.event.update({ where: { id }, data });
  },

  deleteById(id: string) {
    return prisma.event.delete({ where: { id } });
  },
};
