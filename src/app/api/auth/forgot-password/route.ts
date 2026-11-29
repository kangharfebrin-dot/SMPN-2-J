import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { isSmtpConfigured } from "@/lib/env";
import { getRequestClientIpHash, verifyRequestOrigin } from "@/lib/auth/session";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { generateOpaqueToken, hashToken } from "@/lib/security/crypto";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";

const ForgotSchema = z.object({
  email: z.string().trim().email("Alamat email tidak valid.").toLowerCase(),
});

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const ipHash = await getRequestClientIpHash();
    const rate = await checkRateLimit({
      key: `forgot:${ipHash || "anon"}`,
      maxRequests: 5,
      windowSeconds: 15 * 60,
    });
    if (!rate.allowed) {
      return errorResponse("Terlalu banyak permintaan. Coba lagi nanti.", 429);
    }

    const body = await request.json();
    const { email } = ForgotSchema.parse(body);

    if (!isSmtpConfigured()) {
      await recordAuditLog({
        actorEmail: email,
        action: "auth.forgot_password_unavailable",
        entityType: "user",
        summary: "Permintaan lupa kata sandi diajukan saat SMTP belum dikonfigurasi.",
        ipHash,
      });

      return okResponse({
        emailDeliveryAvailable: false,
        message:
          "Layanan email SMTP belum dikonfigurasi pada server ini. Hubungi Super Admin sekolah untuk membuat tautan reset kata sandi satu kali melalui panel Pengguna atau skrip administrasi lokal.",
      });
    }

    // Even when SMTP is configured, never reveal whether an account exists
    const user = await prisma.user.findUnique({ where: { email } });
    if (user && user.isActive) {
      const rawToken = generateOpaqueToken(32);
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt,
        },
      });

      await recordAuditLog({
        actorId: user.id,
        actorEmail: user.email,
        action: "auth.password_reset_requested",
        entityType: "user",
        entityId: user.id,
        summary: "Token reset kata sandi dibuat.",
        ipHash,
      });
    }

    return okResponse({
      emailDeliveryAvailable: true,
      message:
        "Jika alamat email terdaftar dan aktif, instruksi pengaturan ulang kata sandi telah diproses.",
    });
  } catch (err) {
    return handleApiError(err, "auth.forgot-password");
  }
}
