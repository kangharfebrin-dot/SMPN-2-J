import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

export const usersRepository = {
  listUsersAndRoles() {
    return Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          isActive: true,
          lastLoginAt: true,
          lockedUntil: true,
          createdAt: true,
          role: { select: { id: true, key: true, name: true } },
        },
      }),
      prisma.role.findMany({
        orderBy: { key: "asc" },
        select: { id: true, key: true, name: true, description: true },
      }),
    ]);
  },

  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  findByIdWithRole(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
  },

  findRoleByKey(key: string) {
    return prisma.role.findUnique({ where: { key } });
  },

  findRoleById(id: string) {
    return prisma.role.findUnique({ where: { id } });
  },

  createUser(data: Prisma.UserUncheckedCreateInput) {
    return prisma.user.create({
      data,
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        role: { select: { id: true, key: true, name: true } },
      },
    });
  },

  updateUser(id: string, data: Prisma.UserUncheckedUpdateInput) {
    return prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lockedUntil: true,
        role: { select: { id: true, key: true, name: true } },
      },
    });
  },

  createPasswordResetToken(params: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    createdByUserId: string;
  }) {
    return prisma.passwordResetToken.create({
      data: {
        userId: params.userId,
        tokenHash: params.tokenHash,
        expiresAt: params.expiresAt,
        createdByUserId: params.createdByUserId,
      },
    });
  },

  listRolesWithPermissions() {
    return Promise.all([
      prisma.role.findMany({
        orderBy: { key: "asc" },
        include: {
          permissions: { include: { permission: true } },
          _count: { select: { users: true } },
        },
      }),
      prisma.permission.findMany({
        orderBy: [{ module: "asc" }, { key: "asc" }],
      }),
    ]);
  },

  replaceRolePermissions(roleId: string, permissionKeys: string[]) {
    return prisma.$transaction(async (tx) => {
      const perms = await tx.permission.findMany({
        where: { key: { in: permissionKeys } },
      });

      await tx.rolePermission.deleteMany({ where: { roleId } });
      if (perms.length > 0) {
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId, permissionId: p.id })),
        });
      }

      return perms.length;
    });
  },
};
