import path from "node:path";
import { randomUUID } from "node:crypto";

export type AllowedUploadKind = "image" | "document";

export interface DetectedFileType {
  mimeType: string;
  extension: string;
  mediaType: "image" | "document";
}

const FORBIDDEN_EXTENSIONS = new Set([
  ".html",
  ".htm",
  ".xhtml",
  ".svg",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".jsx",
  ".tsx",
  ".php",
  ".exe",
  ".dll",
  ".bat",
  ".cmd",
  ".ps1",
  ".sh",
  ".py",
  ".rb",
  ".jar",
]);

function startsWithBytes(buf: Uint8Array, signature: number[]): boolean {
  if (buf.length < signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (buf[i] !== signature[i]) return false;
  }
  return true;
}

/**
 * Inspects file magic bytes instead of trusting client MIME or filename extension.
 */
export function detectMagicFileType(
  buffer: Buffer,
  originalName: string,
  allowedKind?: AllowedUploadKind,
): DetectedFileType | null {
  const ext = path.extname(originalName).toLowerCase();
  if (FORBIDDEN_EXTENSIONS.has(ext)) {
    return null;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (startsWithBytes(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    if (allowedKind === "document") return null;
    return { mimeType: "image/png", extension: ".png", mediaType: "image" };
  }

  // JPEG: FF D8 FF
  if (startsWithBytes(buffer, [0xff, 0xd8, 0xff])) {
    if (allowedKind === "document") return null;
    return { mimeType: "image/jpeg", extension: ".jpg", mediaType: "image" };
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    if (allowedKind === "document") return null;
    return { mimeType: "image/webp", extension: ".webp", mediaType: "image" };
  }

  // GIF: GIF87a or GIF89a
  if (
    buffer.length >= 6 &&
    (buffer.subarray(0, 6).toString("ascii") === "GIF87a" ||
      buffer.subarray(0, 6).toString("ascii") === "GIF89a")
  ) {
    if (allowedKind === "document") return null;
    return { mimeType: "image/gif", extension: ".gif", mediaType: "image" };
  }

  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    if (allowedKind === "image") return null;
    return { mimeType: "application/pdf", extension: ".pdf", mediaType: "document" };
  }

  // OOXML Office Documents (.docx, .xlsx, .pptx) use ZIP container PK\x03\x04
  if (startsWithBytes(buffer, [0x50, 0x4b, 0x03, 0x04])) {
    if (allowedKind === "image") return null;
    if (ext === ".docx") {
      return {
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        extension: ".docx",
        mediaType: "document",
      };
    }
    if (ext === ".xlsx") {
      return {
        mimeType:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        extension: ".xlsx",
        mediaType: "document",
      };
    }
    if (ext === ".pptx") {
      return {
        mimeType:
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        extension: ".pptx",
        mediaType: "document",
      };
    }
  }

  return null;
}

export function createSafeStorageKey(extension: string): string {
  const safeExt = extension.replace(/[^.a-z0-9]/gi, "").toLowerCase();
  const now = new Date();
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${year}/${month}/${randomUUID()}${safeExt}`;
}

/**
 * Resolves a storage key safely inside baseDir and rejects any path traversal.
 */
export function resolveSafeStoragePath(baseDir: string, storageKey: string): string {
  const root = path.resolve(baseDir);
  const normalizedKey = storageKey.replace(/\\/g, "/");
  if (normalizedKey.includes("..") || path.isAbsolute(normalizedKey)) {
    throw new Error("Invalid storage key path.");
  }
  const resolved = path.resolve(root, normalizedKey);
  if (!resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error("Path traversal detected.");
  }
  return resolved;
}

export function sanitizeOriginalFilename(name: string): string {
  const base = path.basename(name).replace(/[^\w.\-\s]/g, "_").trim();
  return base.slice(0, 180) || "berkas";
}

export function buildContentDisposition(
  disposition: "inline" | "attachment",
  originalName: string,
): string {
  const safeName = sanitizeOriginalFilename(originalName).replace(/["\\\r\n]/g, "_");
  const encoded = encodeURIComponent(safeName);
  return `${disposition}; filename="${safeName}"; filename*=UTF-8''${encoded}`;
}
