import { prisma } from "@/lib/db/prisma";
import { guardAdminRead } from "@/lib/http/api-guards";
import { verifyRequestOrigin } from "@/lib/auth/session";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { StatusTransitionSchema } from "@/lib/validation/schemas";
import {
  validateStatusTransition,
  type ContentStatusValue,
} from "@/lib/workflow/content-status";
import { recordContentRevision } from "@/lib/workflow/revisions";
import {
  createNotificationsForRoles,
  createNotificationForUser,
  recordAuditLog,
} from "@/lib/audit/audit-log";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    if (!verifyRequestOrigin(request)) {
      return errorResponse("Origin tidak valid.", 403);
    }

    const guard = await guardAdminRead("news.read");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const existing = await prisma.news.findFirst({
      where: { id, deletedAt: null },
    });
    if (!existing) {
      return errorResponse("Berita tidak ditemukan.", 404);
    }

    const body = await request.json();
    const parsed = StatusTransitionSchema.parse(body);

    const check = validateStatusTransition({
      module: "news",
      from: existing.status as ContentStatusValue,
      to: parsed.status,
      userPermissions: guard.session.user.permissions,
    });

    if (!check.allowed) {
      return errorResponse(check.reason, 403);
    }

    if (parsed.status === "scheduled" && !parsed.scheduledFor && !existing.scheduledFor) {
      return errorResponse("Tanggal dan waktu jadwal publikasi wajib diisi.", 400);
    }

    const now = new Date();
    const updated = await prisma.news.update({
      where: { id },
      data: {
        status: parsed.status,
        reviewNotes:
          parsed.reviewNotes !== undefined ? parsed.reviewNotes : existing.reviewNotes,
        ...(parsed.status === "in_review" || parsed.status === "revision_required"
          ? { reviewedById: guard.session.user.id }
          : {}),
        ...(parsed.status === "approved"
          ? { reviewedById: guard.session.user.id, approvedById: guard.session.user.id }
          : {}),
        ...(parsed.status === "scheduled"
          ? {
              scheduledFor: parsed.scheduledFor
                ? new Date(parsed.scheduledFor)
                : existing.scheduledFor,
            }
          : {}),
        ...(parsed.status === "published"
          ? {
              publishedAt: existing.publishedAt ?? now,
              publishedById: guard.session.user.id,
            }
          : {}),
      },
    });

    await recordContentRevision({
      entityType: "news",
      entityId: id,
      snapshot: {
        title: updated.title,
        slug: updated.slug,
        excerpt: updated.excerpt,
        bodyHtml: updated.bodyHtml,
        status: updated.status,
      },
      changeSummary: `Status berubah dari ${existing.status} ke ${updated.status}${parsed.reviewNotes ? ` (${parsed.reviewNotes})` : ""}`,
      createdById: guard.session.user.id,
    });

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: `news.status.${updated.status}`,
      entityType: "news",
      entityId: id,
      summary: `Mengubah status berita "${updated.title}" dari ${existing.status} ke ${updated.status}.`,
    });

    // Trigger internal workflow notifications
    if (updated.status === "submitted") {
      await createNotificationsForRoles({
        roleKeys: ["editor", "school_admin", "super_admin"],
        type: "content_submitted",
        title: "Berita Menunggu Pemeriksaan",
        message: `"${updated.title}" dikirim untuk pemeriksaan editorial.`,
        linkUrl: `/admin/berita`,
        excludeUserId: guard.session.user.id,
      });
    } else if (updated.status === "revision_required" && updated.authorId) {
      await createNotificationForUser({
        userId: updated.authorId,
        type: "revision_required",
        title: "Berita Perlu Revisi",
        message: `"${updated.title}" memerlukan perbaikan${parsed.reviewNotes ? `: ${parsed.reviewNotes}` : "."}`,
        linkUrl: `/admin/berita`,
      });
    } else if (updated.status === "approved") {
      await createNotificationsForRoles({
        roleKeys: ["school_admin", "super_admin"],
        type: "content_approved",
        title: "Berita Siap Terbit",
        message: `"${updated.title}" telah disetujui dan siap dijadwalkan/diterbitkan.`,
        linkUrl: `/admin/berita`,
      });
    } else if (updated.status === "published" && updated.authorId) {
      await createNotificationForUser({
        userId: updated.authorId,
        type: "content_published",
        title: "Berita Diterbitkan",
        message: `"${updated.title}" sekarang tayang di website publik.`,
        linkUrl: `/berita/${updated.slug}`,
      });
    }

    return okResponse(updated);
  } catch (err) {
    return handleApiError(err, "admin.news.transition");
  }
}
