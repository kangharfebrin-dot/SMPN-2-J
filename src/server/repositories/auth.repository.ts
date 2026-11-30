import { prisma } from "@/lib/db/prisma";

export const authRepository = {
  findUserByEmailWithRole(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });
  },

  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
    });
  },

  findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  },

  updateLoginFailure(
    userId: string,
    failedLoginAttempts: number,
    lockedUntil: Date | null,
  ) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts,
        lockedUntil,
      },
    });
  },

  updateLoginSuccess(userId: string, now: Date) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });
  },

  updatePassword(userId: string, passwordHash: string, now: Date) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        passwordChangedAt: now,
      },
    });
  },

  countUnreadNotifications(userId: string) {
    return prisma.notification.count({
      where: { userId, isRead: false },
    });
  },

  createPasswordResetToken(params: {
    userId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    return prisma.passwordResetToken.create({
      data: {
        userId: params.userId,
        tokenHash: params.tokenHash,
        expiresAt: params.expiresAt,
      },
    });
  },

  findPasswordResetTokenWithUser(tokenHash: string) {
    return prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
  },

  consumePasswordResetToken(params: {
    tokenId: string;
    userId: string;
    passwordHash: string;
    now: Date;
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.update({
        where: { id: params.tokenId },
        data: { usedAt: params.now },
      });
      await tx.user.update({
        where: { id: params.userId },
        data: {
          passwordHash: params.passwordHash,
          passwordChangedAt: params.now,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    });
  },
};
