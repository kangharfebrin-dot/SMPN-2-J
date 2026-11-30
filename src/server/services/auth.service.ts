import {
  createSession,
  revokeAllUserSessions,
  revokeSessionById,
  setSessionCookie,
  clearSessionCookie,
  type AuthenticatedSession,
} from "@/lib/auth/session";
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createNotificationsForRoles, recordAuditLog } from "@/lib/audit/audit-log";
import { isSmtpConfigured } from "@/lib/env";
import {
  AuthenticationError,
  LockedAccountError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from "@/lib/http/errors";
import { authRepository } from "@/server/repositories/auth.repository";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export async function loginWithCredentials(params: {
  email: string;
  password: string;
  ipHash: string | null;
  userAgent: string | null;
}) {
  const rateKey = `login:${params.ipHash || "anon"}:${params.email}`;
  const rate = await checkRateLimit({
    key: rateKey,
    maxRequests: 10,
    windowSeconds: 15 * 60,
  });

  if (!rate.allowed) {
    throw new RateLimitError(
      "Terlalu banyak percobaan masuk. Silakan tunggu beberapa menit sebelum mencoba lagi.",
    );
  }

  const user = await authRepository.findUserByEmailWithRole(params.email);

  if (!user || !user.isActive) {
    await recordAuditLog({
      actorEmail: params.email,
      action: "auth.login_failed",
      entityType: "user",
      summary: `Percobaan login gagal untuk email ${params.email} (akun tidak ditemukan atau nonaktif).`,
      ipHash: params.ipHash,
    });
    throw new AuthenticationError("Email atau kata sandi salah.");
  }

  const now = new Date();
  if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
    throw new LockedAccountError();
  }

  const valid = await verifyPassword(params.password, user.passwordHash);
  if (!valid) {
    const nextFailures = user.failedLoginAttempts + 1;
    const shouldLock = nextFailures >= MAX_FAILED_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000)
      : null;

    await authRepository.updateLoginFailure(
      user.id,
      shouldLock ? 0 : nextFailures,
      lockedUntil,
    );

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: shouldLock ? "auth.account_locked" : "auth.login_failed",
      entityType: "user",
      entityId: user.id,
      summary: shouldLock
        ? `Akun ${user.email} dikunci sementara ${LOCKOUT_MINUTES} menit setelah ${MAX_FAILED_ATTEMPTS} kegagalan.`
        : `Kata sandi salah pada percobaan login ke-${nextFailures} untuk ${user.email}.`,
      ipHash: params.ipHash,
    });

    if (shouldLock) {
      await createNotificationsForRoles({
        roleKeys: ["super_admin"],
        type: "security_alert",
        title: "Penguncian Sementara Akun",
        message: `Akun ${user.email} dikunci sementara setelah ${MAX_FAILED_ATTEMPTS} kali gagal login.`,
        linkUrl: "/admin/audit-log",
      });
    }

    throw new AuthenticationError("Email atau kata sandi salah.");
  }

  const { rawToken, expiresAt } = await createSession({
    userId: user.id,
    ipHash: params.ipHash,
    userAgent: params.userAgent,
  });

  await authRepository.updateLoginSuccess(user.id, now);
  await setSessionCookie(rawToken, expiresAt);

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: "auth.login_success",
    entityType: "user",
    entityId: user.id,
    summary: `Login berhasil (${user.role.key}).`,
    ipHash: params.ipHash,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      roleKey: user.role.key,
      roleName: user.role.name,
    },
  };
}

export async function logoutSession(
  session: AuthenticatedSession | null,
  ipHash: string | null,
) {
  if (session) {
    await revokeSessionById(session.sessionId);
    await recordAuditLog({
      actorId: session.user.id,
      actorEmail: session.user.email,
      action: "auth.logout",
      entityType: "session",
      entityId: session.sessionId,
      summary: "Pengguna keluar dari panel admin.",
      ipHash,
    });
  }

  await clearSessionCookie();
  return { loggedOut: true };
}

export async function getCurrentUserOverview(session: AuthenticatedSession) {
  const unreadNotifications = await authRepository.countUnreadNotifications(
    session.user.id,
  );
  return {
    user: session.user,
    unreadNotifications,
  };
}

export async function changeUserPassword(params: {
  userId: string;
  currentPassword: string;
  newPassword: string;
  ipHash: string | null;
  userAgent: string | null;
}) {
  const strength = validatePasswordStrength(params.newPassword);
  if (!strength.valid) {
    throw new ValidationError(strength.errors.join(" "));
  }

  const user = await authRepository.findUserById(params.userId);
  if (!user) {
    throw new NotFoundError("Akun tidak ditemukan.");
  }

  const matchesCurrent = await verifyPassword(params.currentPassword, user.passwordHash);
  if (!matchesCurrent) {
    throw new ValidationError("Kata sandi saat ini tidak cocok.");
  }

  const newHash = await hashPassword(params.newPassword);
  await authRepository.updatePassword(user.id, newHash, new Date());

  await revokeAllUserSessions(user.id);
  const { rawToken, expiresAt } = await createSession({
    userId: user.id,
    ipHash: params.ipHash,
    userAgent: params.userAgent,
  });
  await setSessionCookie(rawToken, expiresAt);

  await recordAuditLog({
    actorId: user.id,
    actorEmail: user.email,
    action: "auth.password_changed",
    entityType: "user",
    entityId: user.id,
    summary: "Pengguna mengganti kata sandi dan seluruh sesi lama dicabut.",
    ipHash: params.ipHash,
  });

  return { changed: true };
}

export async function requestPasswordReset(params: {
  email: string;
  ipHash: string | null;
}) {
  const rate = await checkRateLimit({
    key: `forgot:${params.ipHash || "anon"}`,
    maxRequests: 5,
    windowSeconds: 15 * 60,
  });
  if (!rate.allowed) {
    throw new RateLimitError("Terlalu banyak permintaan. Coba lagi nanti.");
  }

  if (!isSmtpConfigured()) {
    await recordAuditLog({
      actorEmail: params.email,
      action: "auth.forgot_password_unavailable",
      entityType: "user",
      summary: "Permintaan lupa kata sandi diajukan saat SMTP belum dikonfigurasi.",
      ipHash: params.ipHash,
    });

    return {
      emailDeliveryAvailable: false,
      message:
        "Layanan email SMTP belum dikonfigurasi pada server ini. Hubungi Super Admin sekolah untuk membuat tautan reset kata sandi satu kali melalui panel Pengguna atau skrip administrasi lokal.",
    };
  }

  const user = await authRepository.findUserByEmail(params.email);
  if (user && user.isActive) {
    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await authRepository.createPasswordResetToken({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.password_reset_requested",
      entityType: "user",
      entityId: user.id,
      summary: "Token reset kata sandi dibuat.",
      ipHash: params.ipHash,
    });
  }

  return {
    emailDeliveryAvailable: true,
    message:
      "Jika alamat email terdaftar dan aktif, instruksi pengaturan ulang kata sandi telah diproses.",
  };
}

export async function resetPasswordWithToken(params: {
  token: string;
  newPassword: string;
  ipHash: string | null;
}) {
  const rate = await checkRateLimit({
    key: `reset:${params.ipHash || "anon"}`,
    maxRequests: 10,
    windowSeconds: 15 * 60,
  });
  if (!rate.allowed) {
    throw new RateLimitError("Terlalu banyak percobaan reset kata sandi.");
  }

  const strength = validatePasswordStrength(params.newPassword);
  if (!strength.valid) {
    throw new ValidationError(strength.errors.join(" "));
  }

  const tokenHash = hashToken(params.token);
  const now = new Date();
  const resetRecord = await authRepository.findPasswordResetTokenWithUser(tokenHash);

  if (
    !resetRecord ||
    resetRecord.usedAt !== null ||
    resetRecord.expiresAt.getTime() <= now.getTime() ||
    !resetRecord.user.isActive
  ) {
    throw new ValidationError("Token reset tidak valid atau sudah kedaluwarsa.");
  }

  const passwordHash = await hashPassword(params.newPassword);
  await authRepository.consumePasswordResetToken({
    tokenId: resetRecord.id,
    userId: resetRecord.userId,
    passwordHash,
    now,
  });

  await revokeAllUserSessions(resetRecord.userId);

  await recordAuditLog({
    actorId: resetRecord.userId,
    actorEmail: resetRecord.user.email,
    action: "auth.password_reset_completed",
    entityType: "user",
    entityId: resetRecord.userId,
    summary: "Kata sandi diatur ulang menggunakan token satu kali.",
    ipHash: params.ipHash,
  });

  return { reset: true };
}
