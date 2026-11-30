import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const mediaRepository = {
  findManyForAdmin(params: {
    where: Prisma.MediaAssetWhereInput;
    skip: number;
    take: number;
  }) {
    return Promise.all([
      prisma.mediaAsset.findMany({
        where: params.where,
        orderBy: { createdAt: "desc" },
        skip: params.skip,
        take: params.take,
        include: {
          uploadedBy: { select: { id: true, name: true } },
        },
      }),
      prisma.mediaAsset.count({ where: params.where }),
    ]);
  },

  findActiveById(id: string) {
    return prisma.mediaAsset.findFirst({ where: { id, deletedAt: null } });
  },

  create(data: Prisma.MediaAssetUncheckedCreateInput) {
    return prisma.mediaAsset.create({ data });
  },

  updateById(id: string, data: Prisma.MediaAssetUncheckedUpdateInput) {
    return prisma.mediaAsset.update({ where: { id }, data });
  },

  softDelete(id: string) {
    return prisma.mediaAsset.update({
      where: { id },
      data: {
        deletedAt: new Date(),
        visibility: "private",
      },
    });
  },
};
