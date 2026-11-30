import fs from "node:fs/promises";
import path from "node:path";
import { MediaType, type Prisma } from "@prisma/client";
import type { AuthenticatedSession } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/permissions";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { getEnv } from "@/lib/env";
import { NotFoundError, ValidationError } from "@/lib/http/errors";
import {
  createSafeStorageKey,
  detectMagicFileType,
  resolveSafeStoragePath,
  sanitizeOriginalFilename,
} from "@/lib/security/upload";
import { parsePagination } from "@/server/services/content-helpers";
import { mediaRepository } from "@/server/repositories/media.repository";

export async function listAdminMedia(searchParams: URLSearchParams) {
  const { page, limit, skip } = parsePagination(searchParams, 20);
  const search = searchParams.get("search")?.trim();
  const category = searchParams.get("category")?.trim();
  const mediaType = searchParams.get("mediaType")?.trim();

  const where: Prisma.MediaAssetWhereInput = {
    deletedAt: null,
    ...(search
      ? {
          OR: [
            { originalName: { contains: search, mode: "insensitive" } },
            { altText: { contains: search, mode: "insensitive" } },
            { caption: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(category ? { category } : {}),
    ...(mediaType === MediaType.image || mediaType === MediaType.document
      ? { mediaType }
      : {}),
  };

  const [items, total] = await mediaRepository.findManyForAdmin({
    where,
    skip,
    take: limit,
  });

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function uploadAdminMedia(
  formData: FormData,
  session: AuthenticatedSession,
) {
  const files = [
    ...formData.getAll("files"),
    ...(formData.get("file") ? [formData.get("file")] : []),
  ].filter((entry): entry is File => entry instanceof File);

  if (files.length === 0) {
    throw new ValidationError("Tidak ada file yang dipilih untuk diunggah.");
  }
  if (files.length > 10) {
    throw new ValidationError("Maksimal 10 file dalam satu kali unggahan.");
  }

  const canManageMedia = hasPermission(session.user.permissions, "media.manage");
  const category =
    String(formData.get("category") || "umum").trim().slice(0, 60) || "umum";
  const altTextInput = String(formData.get("altText") || "").trim().slice(0, 240);
  const captionInput = String(formData.get("caption") || "").trim().slice(0, 300);
  const requestedVisibility =
    String(formData.get("visibility") || "private") === "public"
      ? "public"
      : "private";
  const requestedConsent = String(formData.get("consentVerified") || "false") === "true";

  // Only users with media.manage may mark uploaded media as public/consentVerified immediately
  const visibility = canManageMedia ? requestedVisibility : "private";
  const consentVerified = canManageMedia ? requestedConsent : false;

  const env = getEnv();
  const createdAssets = [];

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const detected = detectMagicFileType(buffer, file.name);
    if (!detected) {
      throw new ValidationError(
        `Format file "${sanitizeOriginalFilename(file.name)}" tidak didukung atau tidak cocok dengan tanda tangan isi file.`,
      );
    }

    const maxBytes =
      detected.mediaType === "image"
        ? env.MAX_UPLOAD_IMAGE_BYTES
        : env.MAX_UPLOAD_DOC_BYTES;

    if (buffer.length === 0 || buffer.length > maxBytes) {
      throw new ValidationError(
        `Ukuran file "${sanitizeOriginalFilename(file.name)}" melebihi batas (${Math.round(maxBytes / (1024 * 1024))} MB).`,
      );
    }

    const storageKey = createSafeStorageKey(detected.extension);
    const targetPath = resolveSafeStoragePath(env.UPLOAD_DIR, storageKey);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, buffer);

    const safeOriginalName = sanitizeOriginalFilename(file.name);
    const asset = await mediaRepository.create({
      storageKey,
      originalName: safeOriginalName,
      mimeType: detected.mimeType,
      sizeBytes: buffer.length,
      mediaType: detected.mediaType,
      category,
      altText: altTextInput || safeOriginalName.replace(/\.[^.]+$/, ""),
      caption: captionInput || null,
      visibility,
      consentVerified,
      uploadedById: session.user.id,
    });

    createdAssets.push(asset);
  }

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "media.uploaded",
    entityType: "media",
    entityId: createdAssets[0]?.id,
    summary: `Mengunggah ${createdAssets.length} berkas media (${visibility}).`,
  });

  return { items: createdAssets };
}

export async function updateAdminMedia(
  id: string,
  data: {
    altText?: string;
    caption?: string | null;
    category?: string;
    visibility?: "public" | "private";
    consentVerified?: boolean;
    consentNote?: string | null;
  },
  session: AuthenticatedSession,
) {
  const existing = await mediaRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Media tidak ditemukan.");
  }

  const updated = await mediaRepository.updateById(id, data);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "media.updated",
    entityType: "media",
    entityId: id,
    summary: `Memperbarui metadata/izin media "${updated.originalName}" (visibility: ${updated.visibility}, consent: ${updated.consentVerified}).`,
  });

  return updated;
}

export async function deleteAdminMedia(id: string, session: AuthenticatedSession) {
  const existing = await mediaRepository.findActiveById(id);
  if (!existing) {
    throw new NotFoundError("Media tidak ditemukan.");
  }

  await mediaRepository.softDelete(id);

  await recordAuditLog({
    actorId: session.user.id,
    actorEmail: session.user.email,
    action: "media.deleted",
    entityType: "media",
    entityId: id,
    summary: `Menghapus (soft-delete) media "${existing.originalName}".`,
  });

  return { deleted: true };
}
