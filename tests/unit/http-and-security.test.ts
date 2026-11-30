import { describe, expect, it } from "vitest";
import { ZodError, z } from "zod";
import {
  AuthenticationError,
  AuthorizationError,
  ConflictError,
  LockedAccountError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from "@/lib/http/errors";
import { handleApiError } from "@/lib/http/responses";
import { buildContentDisposition } from "@/lib/security/upload";

describe("HTTP Error Mapping & Response Standardization", () => {
  it("maps domain AppError subclasses to their expected HTTP status codes", async () => {
    const cases = [
      { err: new ValidationError("Input tidak valid"), status: 400 },
      { err: new AuthenticationError("Harus login"), status: 401 },
      { err: new AuthorizationError("Akses ditolak"), status: 403 },
      { err: new NotFoundError("Tidak ditemukan"), status: 404 },
      { err: new ConflictError("Email sudah ada"), status: 409 },
      { err: new LockedAccountError(), status: 423 },
      { err: new RateLimitError(), status: 429 },
    ];

    for (const { err, status } of cases) {
      const res = handleApiError(err, "test.case");
      expect(res.status).toBe(status);
      const body = (await res.json()) as { ok: boolean; error: string };
      expect(body.ok).toBe(false);
      expect(body.error).toBe(err.message);
    }
  });

  it("maps ZodError to 400 with fieldErrors", async () => {
    const schema = z.object({ title: z.string().min(3) });
    let zodErr: unknown;
    try {
      schema.parse({ title: "a" });
    } catch (e) {
      zodErr = e;
    }

    expect(zodErr).toBeInstanceOf(ZodError);
    const res = handleApiError(zodErr, "test.zod");
    expect(res.status).toBe(400);
    const body = (await res.json()) as {
      ok: boolean;
      fieldErrors?: Record<string, string[]>;
    };
    expect(body.ok).toBe(false);
    expect(body.fieldErrors?.title?.length).toBeGreaterThan(0);
  });

  it("masks unknown errors with 500 without leaking internals", async () => {
    const res = handleApiError(new Error("SECRET_DB_CONNECTION_STRING"), "test.unknown");
    expect(res.status).toBe(500);
    const body = (await res.json()) as { ok: boolean; error: string };
    expect(body.ok).toBe(false);
    expect(body.error).not.toContain("SECRET_DB_CONNECTION_STRING");
  });
});

describe("Content-Disposition Security Helper", () => {
  it("sanitizes dangerous characters and includes UTF-8 filename*", () => {
    const header = buildContentDisposition("attachment", '../../surat"resmi\r\n.pdf');
    expect(header.startsWith("attachment; filename=")).toBe(true);
    expect(header).not.toContain("\r");
    expect(header).not.toContain("\n");
    expect(header).not.toContain("..");
    expect(header).toContain("filename*=UTF-8''");
  });
});
