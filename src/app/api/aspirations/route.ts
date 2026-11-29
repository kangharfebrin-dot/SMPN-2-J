import { prisma } from "@/lib/db/prisma";
import { getRequestClientIpHash, verifyRequestOrigin } from "@/lib/auth/session";
import { generateTrackingCode } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { stripHtmlToText } from "@/lib/security/sanitize";
import { createNotificationsForRoles, recordAuditLog } from "@/lib/audit/audit-log";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { AspirationCreateSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Permintaan ditolak.", 403);
    }

    const ipHash = await getRequestClientIpHash();
    const rate = await checkRateLimit({
      key: `aspiration:${ipHash || "anon"}`,
      maxRequests: 5,
      windowSeconds: 15 * 60,
    });

    if (!rate.allowed) {
      return errorResponse(
        "Batas pengiriman sementara tercapai. Silakan coba lagi setelah 15 menit.",
        429,
      );
    }

    const body = await request.json();
    const parsed = AspirationCreateSchema.parse(body);

    // Honeypot check: bots filling hidden `website` field fail silently/politely
    if (parsed.website && parsed.website.length > 0) {
      return errorResponse("Pengiriman tidak valid.", 400);
    }

    const trackingCode = generateTrackingCode("ASP");
    const created = await prisma.aspiration.create({
      data: {
        trackingCode,
        senderName: parsed.senderName ? stripHtmlToText(parsed.senderName) : null,
        senderRole: parsed.senderRole,
        senderContact: parsed.senderContact
          ? stripHtmlToText(parsed.senderContact)
          : null,
        category: parsed.category,
        subject: stripHtmlToText(parsed.subject),
        message: stripHtmlToText(parsed.message),
        privacyAccepted: true,
        status: "new",
      },
      select: {
        id: true,
        trackingCode: true,
        createdAt: true,
      },
    });

    await createNotificationsForRoles({
      roleKeys: ["super_admin", "school_admin", "editor"],
      type: "aspiration_received",
      title: "Aspirasi Baru Masuk",
      message: `Aspirasi dengan kode ${created.trackingCode} (${parsed.category}) menunggu peninjauan.`,
      linkUrl: "/admin/aspirasi",
    });

    await recordAuditLog({
      action: "aspiration.submitted",
      entityType: "aspiration",
      entityId: created.id,
      summary: `Aspirasi publik diterima (${created.trackingCode}, kategori: ${parsed.category}).`,
      ipHash,
    });

    return okResponse(
      {
        trackingCode: created.trackingCode,
        createdAt: created.createdAt,
        message:
          "Aspirasi Anda telah tercatat dan hanya dapat diakses oleh pengelola berwenang sekolah.",
      },
      201,
    );
  } catch (err) {
    return handleApiError(err, "public.aspirations");
  }
}
