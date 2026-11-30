import type { z } from "zod";
import { revokeAllUserSessions, type AuthenticatedSession } from "@/lib/auth/session";
import { recordAuditLog } from "@/lib/audit/audit-log";
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@/lib/http/errors";
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  validatePasswordStrength,
} from "@/lib/security/crypto";
import type { CreateUserSchema, UpdateUserSchema } from "@/lib/validation/schemas";
import { usersRepository } from "@/server/repositories/users.repository";

type CreateUserPayload = z.infer<typeof CreateUserSchema>;
type UpdateUserPayload = z.infer<typeof UpdateUserSchema> & {
  generateResetToken?: boolean;
  unlockAccount?: boolean;
};

export async function listAdminUsers() {
  const [items, roles] = await usersRepository.listUsersAndRoles();
  return { items, roles };
}

export async function createAdminUser(
  payload: CreateUserPayload,
  session: AuthenticatedSession,
) {
  if (payload.roleKey === "super_admin" && session.user.roleKey !== "super_admin") {
    throw new AuthorizationError("Hanya Super Admin yang dapat membuat akun Super Admin.");
  }

  const strength = validatePasswordStrength(payload.password);
  if (!strength.valid) {
    throw new ValidationError(strength.errors.join(" "));
  }

  const existing = await usersRepository.findByEmail(payload.email);
  if (existing) {
    throw new ConflictError("Email sudah terdaftar.");
  }

  const role = await usersRepository.findRoleByKey(payload.roleKey);
  if (!role) {
    throw new ValidationError("Role tidak ditemukan.");
  }

  const passwordHash = await hashPassword(payload.password);
  const created = await usersRepository.createUser({
    name: payload.name,
    email: payload.email,
    passwordHash,
    roleId: role.id,
    isActive: payload.isActive,
  });

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "user.created",
    entityType: "user",
    entityId: created.id,
    summary: `Membuat akun ${created.email} dengan role ${role.key}.`,
  });

  return created;
}

export async function updateAdminUser(
  id: string,
  payload: UpdateUserPayload,
  session: AuthenticatedSession,
) {
  const target = await usersRepository.findByIdWithRole(id);
  if (!target) {
    throw new NotFoundError("Pengguna tidak ditemukan.");
  }

  if (
    (target.role.key === "super_admin" || payload.roleKey === "super_admin") &&
    session.user.roleKey !== "super_admin"
  ) {
    throw new AuthorizationError(
      "Hanya Super Admin yang dapat mengelola akun atau role Super Admin.",
    );
  }

  if (id === session.user.id && payload.isActive === false) {
    throw new ValidationError("Anda tidak dapat menonaktifkan akun sendiri.");
  }

  let roleId = target.roleId;
  if (payload.roleKey) {
    const role = await usersRepository.findRoleByKey(payload.roleKey);
    if (!role) throw new ValidationError("Role tidak ditemukan.");
    roleId = role.id;
  }

  const updated = await usersRepository.updateUser(id, {
    ...(payload.name !== undefined ? { name: payload.name } : {}),
    ...(payload.roleKey !== undefined ? { roleId } : {}),
    ...(payload.isActive !== undefined ? { isActive: payload.isActive } : {}),
    ...(payload.unlockAccount ? { failedLoginAttempts: 0, lockedUntil: null } : {}),
  });

  if (
    payload.revokeSessions ||
    payload.isActive === false ||
    (payload.roleKey && payload.roleKey !== target.role.key)
  ) {
    await revokeAllUserSessions(id);
  }

  let oneTimeResetToken: string | undefined;
  if (payload.generateResetToken) {
    oneTimeResetToken = generateOpaqueToken(24);
    const tokenHash = hashToken(oneTimeResetToken);
    await usersRepository.createPasswordResetToken({
      userId: id,
      tokenHash,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      createdByUserId: session.user.id,
    });
  }

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: payload.generateResetToken ? "user.reset_token_issued" : "user.updated",
    entityType: "user",
    entityId: id,
    summary: `Memperbarui pengguna ${target.email} (aktif: ${updated.isActive}, role: ${updated.role.key}).`,
  });

  return {
    user: updated,
    ...(oneTimeResetToken ? { oneTimeResetToken } : {}),
  };
}

export async function listAdminRoles() {
  const [roles, permissions] = await usersRepository.listRolesWithPermissions();
  return {
    roles: roles.map((r) => ({
      id: r.id,
      key: r.key,
      name: r.name,
      description: r.description,
      userCount: r._count.users,
      permissionKeys: r.permissions.map((p) => p.permission.key),
    })),
    permissions,
  };
}

export async function updateAdminRolePermissions(
  roleId: string,
  permissionKeys: string[],
  session: AuthenticatedSession,
) {
  const role = await usersRepository.findRoleById(roleId);
  if (!role) {
    throw new NotFoundError("Role tidak ditemukan.");
  }

  if (role.key === "super_admin") {
    const protectedKeys = ["roles.manage", "users.manage", "settings.manage"];
    const missing = protectedKeys.filter((k) => !permissionKeys.includes(k));
    if (missing.length > 0) {
      throw new ValidationError(
        "Role Super Admin wajib mempertahankan izin manajemen role, pengguna, dan pengaturan.",
      );
    }
  }

  const count = await usersRepository.replaceRolePermissions(roleId, permissionKeys);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "role.permissions_updated",
    entityType: "role",
    entityId: roleId,
    summary: `Memperbarui ${count} izin untuk role ${role.key}.`,
  });

  return { updated: true, count };
}
