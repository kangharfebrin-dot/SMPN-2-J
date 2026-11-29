import { prisma } from "@/lib/db/prisma";
import {
  createSession,
  getRequestClientIpHash,
  getRequestUserAgent,
  requireApiSession,
  revokeAllUserSessions,
  setSessionCookie,
  verifyRequestOrigin,
} from "@/lib/auth/session";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
} from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { ChangePasswordSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const auth = await requireApiSession();
    if (!auth.ok) {
      return errorResponse(auth.error, auth.status);
    }

    const body = await request.json();
    const { currentPassword, newPassword } = ChangePasswordSchema.parse(body);

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return errorResponse(strength.errors.join(" "), 400);
    }

    const user = await prisma.user.findUnique({
      where: { id: auth.session.user.id },
    });

    if (!user) {
      return errorResponse("Akun tidak ditemukan.", 404);
    }

    const matchesCurrent = await verifyPassword(currentPassword, user.passwordHash);
    if (!matchesCurrent) {
      return errorResponse("Kata sandi saat ini tidak cocok.", 400);
    }

    const newHash = await hashPassword(newPassword);
    const now = new Date();

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newHash,
          passwordChangedAt: now,
        },
      });
    });

    await revokeAllUserSessions(user.id);
    const ipHash = await getRequestClientIpHash();
    const userAgent = await getRequestUserAgent();
    const { rawToken, expiresAt } = await createSession({
      userId: user.id,
      ipHash,
      userAgent,
    });
    await setSessionCookie(rawToken, expiresAt);

    await recordAuditLog({
      actorId: user.id,
      actorEmail: user.email,
      action: "auth.password_changed",
      entityType: "user",
      entityId: user.id,
      summary: "Pengguna mengganti kata sandi dan seluruh sesi lama dicabut.",
      ipHash,
    });

    return okResponse({ changed: true });
  } catch (err) {
    return handleApiError(err, "auth.change-password");
  }
}
