import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const documentsRepository = {
  findManyForAdmin() {
    return prisma.document.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        media: {
          select: { id: true, originalName: true, mimeType: true, sizeBytes: true },
        },
      },
    });
  },

  findBySlug(slug: string) {
    return prisma.document.findUnique({ where: { slug }, select: { id: true } });
  },

  findById(id: string) {
    return prisma.document.findUnique({ where: { id } });
  },

  create(data: Prisma.DocumentUncheckedCreateInput) {
    return prisma.document.create({ data });
  },

  updateById(id: string, data: Prisma.DocumentUncheckedUpdateInput) {
    return prisma.document.update({ where: { id }, data });
  },

  deleteById(id: string) {
    return prisma.document.delete({ where: { id } });
  },
};
