import fs from "node:fs/promises";
import { hasPermission } from "@/lib/auth/permissions";
import { type AuthenticatedSession } from "@/lib/auth/session";
import { createNotificationsForRoles, recordAuditLog } from "@/lib/audit/audit-log";
import { getEnv } from "@/lib/env";
import {
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from "@/lib/http/errors";
import { generateTrackingCode } from "@/lib/security/crypto";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { stripHtmlToText } from "@/lib/security/sanitize";
import { buildContentDisposition, resolveSafeStoragePath } from "@/lib/security/upload";
import { publicRepository } from "@/server/repositories/public.repository";

export async function checkHealth() {
  await publicRepository.pingDatabase();
  return {
    ok: true,
    service: "smpn2juwangi-website",
    timestamp: new Date().toISOString(),
  };
}

export async function submitPublicAspiration(params: {
  senderName?: string | null;
  senderRole: string;
  senderContact?: string | null;
  category: string;
  subject: string;
  message: string;
  website?: string;
  ipHash: string | null;
}) {
  const rate = await checkRateLimit({
    key: `aspiration:${params.ipHash || "anon"}`,
    maxRequests: 5,
    windowSeconds: 15 * 60,
  });

  if (!rate.allowed) {
    throw new RateLimitError(
      "Batas pengiriman sementara tercapai. Silakan coba lagi setelah 15 menit.",
    );
  }

  // Honeypot check: bots filling hidden `website` field fail politely
  if (params.website && params.website.length > 0) {
    throw new ValidationError("Pengiriman tidak valid.");
  }

  const trackingCode = generateTrackingCode("ASP");
  const created = await publicRepository.createAspiration({
    trackingCode,
    senderName: params.senderName ? stripHtmlToText(params.senderName) : null,
    senderRole: params.senderRole,
    senderContact: params.senderContact ? stripHtmlToText(params.senderContact) : null,
    category: params.category,
    subject: stripHtmlToText(params.subject),
    message: stripHtmlToText(params.message),
  });

  await createNotificationsForRoles({
    roleKeys: ["super_admin", "school_admin", "editor"],
    type: "aspiration_received",
    title: "Aspirasi Baru Masuk",
    message: `Aspirasi dengan kode ${created.trackingCode} (${params.category}) menunggu peninjauan.`,
    linkUrl: "/admin/aspirasi",
  });

  await recordAuditLog({
    action: "aspiration.submitted",
    entityType: "aspiration",
    entityId: created.id,
    summary: `Aspirasi publik diterima (${created.trackingCode}, kategori: ${params.category}).`,
    ipHash: params.ipHash,
  });

  return {
    trackingCode: created.trackingCode,
    createdAt: created.createdAt,
    message:
      "Aspirasi Anda telah tercatat dan hanya dapat diakses oleh pengelola berwenang sekolah.",
  };
}

export async function getMediaFileForServing(
  id: string,
  session: AuthenticatedSession | null,
) {
  const asset = await publicRepository.findActiveMediaById(id);
  if (!asset) {
    throw new NotFoundError("Berkas tidak ditemukan.");
  }

  if (asset.visibility !== "public") {
    if (!session || !hasPermission(session.user.permissions, "media.read")) {
      throw new AuthorizationError("Akses berkas dibatasi.");
    }
  }

  const filePath = resolveSafeStoragePath(getEnv().UPLOAD_DIR, asset.storageKey);
  const bytes = await fs.readFile(filePath).catch(() => {
    throw new NotFoundError("Berkas tidak dapat diakses.");
  });

  return {
    bytes,
    mimeType: asset.mimeType,
    contentDisposition: buildContentDisposition("inline", asset.originalName),
    cacheControl:
      asset.visibility === "public"
        ? "public, max-age=86400, stale-while-revalidate=604800"
        : "private, no-store",
  };
}

export async function getDocumentFileForDownload(
  id: string,
  session: AuthenticatedSession | null,
) {
  const doc = await publicRepository.findDocumentWithMediaById(id);
  if (!doc || doc.media.deletedAt !== null) {
    throw new NotFoundError("Dokumen tidak ditemukan.");
  }

  const isPubliclyAvailable = doc.status === "published" && doc.isPublic;
  if (!isPubliclyAvailable) {
    if (!session || !hasPermission(session.user.permissions, "documents.read")) {
      throw new AuthorizationError("Dokumen bersifat internal atau belum diterbitkan.");
    }
  }

  const filePath = resolveSafeStoragePath(getEnv().UPLOAD_DIR, doc.media.storageKey);
  const bytes = await fs.readFile(filePath).catch(() => {
    throw new NotFoundError("Dokumen tidak dapat diunduh.");
  });

  if (isPubliclyAvailable) {
    await publicRepository.incrementDocumentDownloadCount(doc.id).catch(() => undefined);
  }

  return {
    bytes,
    mimeType: doc.media.mimeType,
    contentDisposition: buildContentDisposition("attachment", doc.media.originalName),
    cacheControl: isPubliclyAvailable ? "public, max-age=3600" : "private, no-store",
  };
}

export async function getPublishedAnnouncementBySlug(slug: string) {
  return publicRepository.findPublishedAnnouncementBySlug(slug);
}

export async function incrementNewsViewCount(id: string) {
  await publicRepository.incrementNewsViewCount(id).catch(() => undefined);
}

export async function getDynamicSitemapData() {
  return publicRepository.getSitemapEntries();
}
