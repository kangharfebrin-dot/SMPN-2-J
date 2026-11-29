import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { guardAdminMutation } from "@/lib/http/api-guards";
import { revokeAllUserSessions } from "@/lib/auth/session";
import { generateOpaqueToken, hashToken } from "@/lib/security/crypto";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { UpdateUserSchema } from "@/lib/validation/schemas";
import { recordAuditLog } from "@/lib/audit/audit-log";

const ExtendedUserActionSchema = UpdateUserSchema.extend({
  generateResetToken: z.boolean().optional(),
  unlockAccount: z.boolean().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const guard = await guardAdminMutation(request, "users.manage");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const target = await prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!target) return errorResponse("Pengguna tidak ditemukan.", 404);

    const parsed = ExtendedUserActionSchema.parse(await request.json());

    if (
      (target.role.key === "super_admin" || parsed.roleKey === "super_admin") &&
      guard.session.user.roleKey !== "super_admin"
    ) {
      return errorResponse(
        "Hanya Super Admin yang dapat mengelola akun atau role Super Admin.",
        403,
      );
    }

    if (id === guard.session.user.id && parsed.isActive === false) {
      return errorResponse("Anda tidak dapat menonaktifkan akun sendiri.", 400);
    }

    let roleId = target.roleId;
    if (parsed.roleKey) {
      const role = await prisma.role.findUnique({ where: { key: parsed.roleKey } });
      if (!role) return errorResponse("Role tidak ditemukan.", 400);
      roleId = role.id;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        ...(parsed.name !== undefined ? { name: parsed.name } : {}),
        ...(parsed.roleKey !== undefined ? { roleId } : {}),
        ...(parsed.isActive !== undefined ? { isActive: parsed.isActive } : {}),
        ...(parsed.unlockAccount
          ? { failedLoginAttempts: 0, lockedUntil: null }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lockedUntil: true,
        role: { select: { id: true, key: true, name: true } },
      },
    });

    if (
      parsed.revokeSessions ||
      parsed.isActive === false ||
      (parsed.roleKey && parsed.roleKey !== target.role.key)
    ) {
      await revokeAllUserSessions(id);
    }

    let oneTimeResetToken: string | undefined;
    if (parsed.generateResetToken) {
      oneTimeResetToken = generateOpaqueToken(24);
      const tokenHash = hashToken(oneTimeResetToken);
      await prisma.passwordResetToken.create({
        data: {
          userId: id,
          tokenHash,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
          createdByUserId: guard.session.user.id,
        },
      });
    }

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: parsed.generateResetToken ? "user.reset_token_issued" : "user.updated",
      entityType: "user",
      entityId: id,
      summary: `Memperbarui pengguna ${target.email} (aktif: ${updated.isActive}, role: ${updated.role.key}).`,
    });

    return okResponse({
      user: updated,
      ...(oneTimeResetToken ? { oneTimeResetToken } : {}),
    });
  } catch (err) {
    return handleApiError(err, "admin.users.update");
  }
}
