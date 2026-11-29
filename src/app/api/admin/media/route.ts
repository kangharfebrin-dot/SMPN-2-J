import fs from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { MediaType, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getEnv } from "@/lib/env";
import { guardAdminMutation, guardAdminRead } from "@/lib/http/api-guards";
import { errorResponse, handleApiError, okResponse } from "@/lib/http/responses";
import { hasPermission } from "@/lib/auth/permissions";
import {
  createSafeStorageKey,
  detectMagicFileType,
  resolveSafeStoragePath,
  sanitizeOriginalFilename,
} from "@/lib/security/upload";
import { recordAuditLog } from "@/lib/audit/audit-log";
import { parsePagination } from "@/server/services/content-helpers";

export async function GET(request: NextRequest) {
  try {
    const guard = await guardAdminRead("media.read");
    if (!guard.ok) return guard.response;

    const sp = request.nextUrl.searchParams;
    const { page, limit, skip } = parsePagination(sp, 20);
    const search = sp.get("search")?.trim();
    const category = sp.get("category")?.trim();
    const mediaType = sp.get("mediaType")?.trim();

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

    const [items, total] = await Promise.all([
      prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          uploadedBy: { select: { id: true, name: true } },
        },
      }),
      prisma.mediaAsset.count({ where }),
    ]);

    return okResponse({
      items,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return handleApiError(err, "admin.media.list");
  }
}

export async function POST(request: Request) {
  try {
    const guard = await guardAdminMutation(request, "media.upload");
    if (!guard.ok) return guard.response;

    const formData = await request.formData();
    const files = [
      ...formData.getAll("files"),
      ...(formData.get("file") ? [formData.get("file")] : []),
    ].filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return errorResponse("Tidak ada file yang dipilih untuk diunggah.", 400);
    }
    if (files.length > 10) {
      return errorResponse("Maksimal 10 file dalam satu kali unggahan.", 400);
    }

    const canManageMedia = hasPermission(guard.session.user.permissions, "media.manage");
    const category = String(formData.get("category") || "umum").trim().slice(0, 60) || "umum";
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
        return errorResponse(
          `Format file "${sanitizeOriginalFilename(file.name)}" tidak didukung atau tidak cocok dengan tanda tangan isi file.`,
          400,
        );
      }

      const maxBytes =
        detected.mediaType === "image"
          ? env.MAX_UPLOAD_IMAGE_BYTES
          : env.MAX_UPLOAD_DOC_BYTES;

      if (buffer.length === 0 || buffer.length > maxBytes) {
        return errorResponse(
          `Ukuran file "${sanitizeOriginalFilename(file.name)}" melebihi batas (${Math.round(maxBytes / (1024 * 1024))} MB).`,
          400,
        );
      }

      const storageKey = createSafeStorageKey(detected.extension);
      const targetPath = resolveSafeStoragePath(env.UPLOAD_DIR, storageKey);
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, buffer);

      const safeOriginalName = sanitizeOriginalFilename(file.name);
      const asset = await prisma.mediaAsset.create({
        data: {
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
          uploadedById: guard.session.user.id,
        },
      });

      createdAssets.push(asset);
    }

    await recordAuditLog({
      actorId: guard.session.user.id,
      actorEmail: guard.session.user.email,
      action: "media.uploaded",
      entityType: "media",
      entityId: createdAssets[0]?.id,
      summary: `Mengunggah ${createdAssets.length} berkas media (visibilitas: ${visibility}).`,
    });

    return okResponse({ items: createdAssets }, 201);
  } catch (err) {
    return handleApiError(err, "admin.media.upload");
  }
}
