import { prisma } from "@/lib/db/prisma";
import {
  createSession,
  getRequestClientIpHash,
  getRequestUserAgent,
  setSessionCookie,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import { verifyPassword } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog, createNotificationsForRoles } from "@/lib/audit/audit-log";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { LoginSchema } from "@/lib/validation/schemas";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak: origin tidak valid.", 403);
    }

    const body = await request.json();
    const { email, password } = LoginSchema.parse(body);

    const ipHash = await getRequestClientIpHash();
    const rateKey = `login:${ipHash || "anon"}:${email}`;
    const rate = await checkRateLimit({
      key: rateKey,
      maxRequests: 10,
      windowSeconds: 15 * 60,
    });

    if (!rate.allowed) {
      return errorResponse(
        "Terlalu banyak percobaan masuk. Silakan tunggu beberapa menit sebelum mencoba lagi.",
        429,
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
      },
    });

    if (!user || !user.isActive) {
      await recordAuditLog({
        actorEmail: email,
        action: "auth.login_failed",
        entityType: "user",
        summary: `Percobaan login gagal untuk email ${email} (akun tidak ditemukan atau nonaktif).`,
        ipHash,
      });
      return errorResponse("Email atau kata sandi salah.", 401);
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      return errorResponse(
        "Akun dikunci sementara karena percobaan login berulang. Coba lagi setelah masa tunggu berakhir.",
        423,
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      const nextFailures = user.failedLoginAttempts + 1;
      const shouldLock = nextFailures >= MAX_FAILED_ATTEMPTS;
      const lockedUntil = shouldLock
        ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: shouldLock ? 0 : nextFailures,
          lockedUntil,
        },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: shouldLock ? "auth.account_locked" : "auth.login_failed",
        entityType: "user",
        entityId: user.id,
        summary: shouldLock
          ? `Akun ${user.email} dikunci sementara ${LOCKOUT_MINUTES} menit setelah ${MAX_FAILED_ATTEMPTS} kegagalan.`
          : `Kata sandi salah pada percobaan login ke-${nextFailures} untuk ${user.email}.`,
        ipHash,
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

      return errorResponse("Email atau kata sandi salah.", 401);
    }

    const userAgent = await getRequestUserAgent();
    const { rawToken, expiresAt } = await createSession({
      userId: user.id,
      ipHash,
      userAgent,
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
      },
    });

    await setSessionCookie(rawToken, expiresAt);

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.login_success",
      entityType: "user",
      entityId: user.id,
      summary: `Login berhasil (${user.role.key}).`,
      ipHash,
    });

    return okResponse({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        roleKey: user.role.key,
        roleName: user.role.name,
      },
    });
  } catch (err) {
    return handleApiError(err, "auth.login");
  }
}
