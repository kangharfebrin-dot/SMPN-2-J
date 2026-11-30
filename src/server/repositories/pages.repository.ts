import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const pagesRepository = {
  findManyForAdmin(search?: string) {
    return prisma.page.findMany({
      where: {
        deletedAt: null,
        ...(search
          ? {
              OR: [
                { title: { contains: search, mode: "insensitive" } },
                { slug: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ sectionGroup: "asc" }, { title: "asc" }],
    });
  },

  findBySlug(slug: string) {
    return prisma.page.findUnique({ where: { slug }, select: { id: true } });
  },

  findActiveById(id: string) {
    return prisma.page.findFirst({ where: { id, deletedAt: null } });
  },

  create(data: Prisma.PageUncheckedCreateInput) {
    return prisma.page.create({ data });
  },

  updateById(id: string, data: Prisma.PageUncheckedUpdateInput) {
    return prisma.page.update({ where: { id }, data });
  },

  softDelete(id: string) {
    return prisma.page.update({
      where: { id },
      data: { deletedAt: new Date(), status: "archived" },
    });
  },

  findRevision(revisionId: string, pageId: string) {
    return prisma.contentRevision.findFirst({
      where: { id: revisionId, entityType: "page", entityId: pageId },
    });
  },
};
