import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { getRequestClientIpHash, revokeAllUserSessions, verifyRequestOrigin } from "@/lib/auth/session";
import { hashPassword, hashToken, validatePasswordStrength } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";

const ResetPasswordSchema = z.object({
  token: z.string().min(20, "Token tidak valid."),
  newPassword: z.string().min(12, "Kata sandi baru minimal 12 karakter."),
});

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const ipHash = await getRequestClientIpHash();
    const rate = await checkRateLimit({
      key: `reset:${ipHash || "anon"}`,
      maxRequests: 10,
      windowSeconds: 15 * 60,
    });
    if (!rate.allowed) {
      return errorResponse("Terlalu banyak percobaan reset kata sandi.", 429);
    }

    const body = await request.json();
    const { token, newPassword } = ResetPasswordSchema.parse(body);

    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      return errorResponse(strength.errors.join(" "), 400);
    }

    const tokenHash = hashToken(token);
    const now = new Date();

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (
      !resetRecord ||
      resetRecord.usedAt !== null ||
      resetRecord.expiresAt.getTime() <= now.getTime() ||
      !resetRecord.user.isActive
    ) {
      return errorResponse("Token reset tidak valid atau sudah kedaluwarsa.", 400);
    }

    const passwordHash = await hashPassword(newPassword);

    await prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: now },
      });
      await tx.user.update({
        where: { id: resetRecord.userId },
        data: {
          passwordHash,
          passwordChangedAt: now,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
      });
    });

    await revokeAllUserSessions(resetRecord.userId);

    await recordAuditLog({
      actorId: resetRecord.userId,
      actorEmail: resetRecord.user.email,
      action: "auth.password_reset_completed",
      entityType: "user",
      entityId: resetRecord.userId,
      summary: "Kata sandi diatur ulang menggunakan token satu kali.",
      ipHash,
    });

    return okResponse({ reset: true });
  } catch (err) {
    return handleApiError(err, "auth.reset-password");
  }
}
