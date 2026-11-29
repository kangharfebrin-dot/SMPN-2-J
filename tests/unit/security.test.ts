import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  hashPassword,
  validatePasswordStrength,
  verifyPassword,
  generateTrackingCode,
} from "@/lib/security/crypto";
import { sanitizeRichHtml, stripHtmlToText } from "@/lib/security/sanitize";
import {
  createSafeStorageKey,
  detectMagicFileType,
  resolveSafeStoragePath,
  sanitizeOriginalFilename,
} from "@/lib/security/upload";

describe("Security & Crypto Helpers", () => {
  it("rejects weak or common passwords and accepts strong passwords", () => {
    expect(validatePasswordStrength("admin123").valid).toBe(false);
    expect(validatePasswordStrength("Short1!").valid).toBe(false);
    expect(validatePasswordStrength("onlylowercase123!").valid).toBe(false);
    expect(validatePasswordStrength("smpn2juwangi").valid).toBe(false);

    const ok = validatePasswordStrength("Smpn2Juwangi#2026!");
    expect(ok.valid).toBe(true);
    expect(ok.errors).toHaveLength(0);
  });

  it("hashes and verifies passwords with scrypt safely", async () => {
    const hash = await hashPassword("ValidPass#2026!");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(await verifyPassword("ValidPass#2026!", hash)).toBe(true);
    expect(await verifyPassword("WrongPass#2026!", hash)).toBe(false);
    expect(await verifyPassword("anything", "malformed-hash")).toBe(false);
  });

  it("generates distinct tracking codes", () => {
    const c1 = generateTrackingCode("ASP");
    const c2 = generateTrackingCode("ASP");
    expect(c1).toMatch(/^ASP-\d{8}-[A-F0-9]{8}$/);
    expect(c1).not.toBe(c2);
  });
});

describe("XSS HTML Sanitization", () => {
  it("strips dangerous script tags, event handlers, and javascript URIs", () => {
    const dirty =
      '<p onclick="alert(1)">Halo</p><script>alert("xss")</script><a href="javascript:alert(1)">Klik</a><img src="https://example.com/a.jpg" onerror="evil()" alt="Foto" />';
    const clean = sanitizeRichHtml(dirty);

    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onclick");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
    expect(clean).toContain("<p>Halo</p>");
  });

  it("preserves safe internal media images and strips HTML to plain text", () => {
    const html = '<h2>Judul</h2><p>Berita <strong>resmi</strong></p><img src="/api/media/123" alt="Kegiatan" />';
    const clean = sanitizeRichHtml(html);
    expect(clean).toContain('src="/api/media/123"');
    expect(stripHtmlToText(html)).toBe("JudulBerita resmi");
  });
});

describe("Upload Magic-Byte & Path Traversal Security", () => {
  it("validates PNG and PDF magic bytes and rejects spoofed HTML payloads", () => {
    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    expect(detectMagicFileType(pngBytes, "foto.png")).toEqual({
      mimeType: "image/png",
      extension: ".png",
      mediaType: "image",
    });

    const pdfBytes = Buffer.from("%PDF-1.7\n1 0 obj", "ascii");
    expect(detectMagicFileType(pdfBytes, "surat.pdf")).toEqual({
      mimeType: "application/pdf",
      extension: ".pdf",
      mediaType: "document",
    });

    const fakePngWithScript = Buffer.from("<script>alert(1)</script>", "utf8");
    expect(detectMagicFileType(fakePngWithScript, "evil.png")).toBeNull();
    expect(detectMagicFileType(pngBytes, "shell.php")).toBeNull();
    expect(detectMagicFileType(pngBytes, "xss.svg")).toBeNull();
  });

  it("prevents path traversal and creates UUID storage keys", () => {
    const key = createSafeStorageKey(".png");
    expect(key).toMatch(/^\d{4}\/\d{2}\/[0-9a-f-]+\.png$/);

    const safe = resolveSafeStoragePath("./storage/uploads", key);
    expect(safe.startsWith(path.resolve("./storage/uploads"))).toBe(true);

    expect(() =>
      resolveSafeStoragePath("./storage/uploads", "../../etc/passwd"),
    ).toThrow();
    expect(sanitizeOriginalFilename("../../evil<script>.png")).not.toContain("..");
  });
});
